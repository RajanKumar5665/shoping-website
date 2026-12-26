import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Cart from "../models/cart.model.js";
import crypto from "crypto";
import razorpay from "../helpers/razorpay.js";

const validateOrderStock = async (cartItems) => {
  for (const item of cartItems) {
    const product = await Product.findById(item.productId);

    if (!product) {
      throw new Error(`Product not found: ${item.title}`);
    }

    if (product.totalStock < item.quantity) {
      throw new Error(`Not enough stock for ${product.title}`);
    }

    product.totalStock -= item.quantity;
    await product.save();
  }
};

const applyOrderStock = async (cartItems) => {
  for (const item of cartItems) {
    const product = await Product.findById(item.productId);

    if (!product) {
      throw new Error(`Product not found: ${item.title}`);
    }

    product.totalStock -= item.quantity;
    await product.save();
  }
};

export const createOrder = async (req, res) => {
  try {
    const {
      userId,
      cartItems,
      addressInfo,
      orderStatus,
      paymentMethod,
      paymentStatus,
      totalAmount,
      orderDate,
      orderUpdateDate,
      paymentId,
      payerId,
      paymentSignature,
      razorpayOrderId,
      cartId,
    } = req.body;

    const method = (paymentMethod || "").toLowerCase();

    if (!userId || !cartItems?.length || !addressInfo || !totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Missing required order data",
      });
    }

    if (method === "cod") {
      await validateOrderStock(cartItems);
      await applyOrderStock(cartItems);

      const order = await Order.create({
        userId,
        cartId,
        cartItems,
        addressInfo,
        orderStatus: orderStatus || "pending",
        paymentMethod: "COD",
        paymentStatus: "pending",
        totalAmount,
        orderDate,
        orderUpdateDate,
        paymentId: "COD",
        payerId: "COD",
      });

      await Cart.findByIdAndDelete(order.cartId);

      return res.status(201).json({
        success: true,
        message: "COD order placed successfully",
        orderId: order._id,
        data: order,
      });
    }

    if (method !== "razorpay") {
      return res.status(400).json({
        success: false,
        message: "Only Razorpay or COD are supported",
      });
    }

    await validateOrderStock(cartItems);

    const order = await Order.create({
      userId,
      cartId,
      cartItems,
      addressInfo,
      orderStatus: orderStatus || "pending",
      paymentMethod: "Razorpay",
      paymentStatus: paymentStatus || "pending",
      totalAmount,
      orderDate,
      orderUpdateDate,
      paymentId: paymentId || "",
      payerId: payerId || "",
      paymentSignature: paymentSignature || "",
      razorpayOrderId: razorpayOrderId || "",
    });

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(Number(totalAmount) * 100),
      currency: "INR",
      receipt: order._id.toString(),
    });

    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(201).json({
      success: true,
      orderId: order._id,
      keyId: process.env.RAZORPAY_KEY_ID || "",
      razorpayOrder,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

export const capturePayment = async (req, res) => {
  try {
    const {
      paymentId,
      payerId,
      orderId,
      paymentSignature,
      razorpayOrderId,
    } = req.body;

    let order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order can not be found",
      });
    }

    if (order.paymentMethod !== "Razorpay") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(`${razorpayOrderId || order.razorpayOrderId}|${paymentId}`)
      .digest("hex");

    if (!paymentSignature || paymentSignature !== expectedSignature) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";
    order.paymentId = paymentId;
    order.payerId = payerId;
    order.paymentSignature = paymentSignature;
    order.razorpayOrderId = razorpayOrderId || order.razorpayOrderId;

    await applyOrderStock(order.cartItems);
    await Cart.findByIdAndDelete(order.cartId);

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order confirmed",
      data: order,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

export const getAllOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId });

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

export const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

