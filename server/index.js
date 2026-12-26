import "./database/environment.js";
import adminSession, { requireAdmin } from "./routes/adminSession.js";
import { verifySession } from "./controllers/clerkAuth.js";
import { authMiddleware } from "./controllers/auth.controller.js";
import Order from "./models/order.model.js";
import Cart from "./models/cart.model.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./database/db.js";
import authRouter from "./routes/auth.route.js"
import productRouter from "./routes/product.route.js"
import shopProductRouter from "./routes/shop.route.js"
import cartItem from "./routes/cart.route.js"
import addressRoute from "./routes/address.route.js"
import orderRoute from "./routes/order.route.js"
import adminOrderRouter from "./routes/adminOrder.route.js"
import searchRoute from "./routes/search.route.js"
import shopReviewRouter from "./routes/review.route.js"
import featureRouter from "./routes/feature.route.js"


const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "DELETE", "PUT"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Admin-Session",
      "Cache-Control",
      "Expires",
      "Pragma",
    ],
}));

// define midlleware
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({extended: true}));

// const _dirname = path.dirname("");
// const buildpath = path.join(_dirname, "../client/dist");
// app.use(express.static(buildpath));

const PORT = process.env.PORT || 8000;


app.use("/api/manage", adminSession);
app.use("/api/product", requireAdmin, productRouter);
app.use("/api/admin/orders", requireAdmin, adminOrderRouter);
app.use("/api/features", (req, res, next) =>
  req.method === "GET" ? next() : requireAdmin(req, res, next), featureRouter);

if (verifySession) {
  app.use(verifySession);
  app.use(["/api/addresses", "/api/orders", "/api/reviews"], (req, res, next) => {
    if (req.baseUrl === "/api/reviews" && req.method === "GET") return next();
    authMiddleware(req, res, next);
  });
  app.use(["/api/addresses", "/api/orders", "/api/reviews"], (req, res, next) => {
    if (!req.user) return next();
    if (req.body) {
      req.body.userId = req.user.userId;
      if (req.baseUrl === "/api/reviews") req.body.userName = req.user.userName;
    }
    next();
  });
  app.use(["/api/addresses/get/:userId", "/api/addresses/delete/:userId",
    "/api/addresses/update/:userId", "/api/orders/list/:userId"], (req, res, next) => {
    if (req.params.userId !== req.user.userId) return res.sendStatus(403);
    next();
  });
  app.use(["/api/orders/details/:id", "/api/orders/capture", "/api/orders/create"], async (req, res, next) => {
    try {
      const create = req.baseUrl.endsWith("/create");
      const id = create ? req.body?.cartId : req.params.id || req.body?.orderId;
      const Model = create ? Cart : Order;
      if (typeof id !== "string" || !await Model.exists({ _id: id, userId: req.user.userId })) {
        return res.sendStatus(403);
      }
      next();
    } catch {
      res.sendStatus(400);
    }
  });
}

//define route
app.use('/api/auth', authRouter)
app.use('/api/shop', shopProductRouter);
app.use('/api/cart', cartItem)
app.use('/api/addresses', addressRoute);
app.use('/api/orders', orderRoute);
app.use('/api/search', searchRoute);
app.use('/api/reviews', shopReviewRouter);


app.listen(PORT, () =>{
       console.log(`server is listening on port ${PORT}`);
})
     
     
connectDB();






