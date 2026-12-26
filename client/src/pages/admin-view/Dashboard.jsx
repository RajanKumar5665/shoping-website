import { Link } from "react-router-dom";
import { Package, ShoppingBag, Truck, Wallet } from "lucide-react";
import { getAllOrdersForAdmin } from "@/store/admin/order-slice";
import { fetchAllProduct } from "@/store/admin/product-slice";
import { money, orderDate, statusLabel } from "@/lib/orders";
import ProductImageUpload from '@/components/admin-view/ProductImageUpload';
import { Button } from '@/components/ui/button';
import React from 'react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { addFeatureImage, getFeatureImages } from '@/store/common-slice';
import { toast } from "sonner";



const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [showUploader, setShowUploader] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const dispatch = useDispatch();
  const { featureImageList } = useSelector((state) => state.commonFeature);
  function handleUploadFeatureImage() {
    if (!uploadedImageUrl) {
      toast.error("Please upload an image first");
      return;
    }
    dispatch(addFeatureImage(uploadedImageUrl)).then((data) => {
      if (data?.payload?.success) {
        dispatch(getFeatureImages());
        setImageFile(null);
        setUploadedImageUrl("");
        setShowUploader(false);
        toast.success("Feature image added");
      }
    });
  }
    
   useEffect(() => {
    dispatch(getFeatureImages());
    Promise.all([dispatch(getAllOrdersForAdmin()), dispatch(fetchAllProduct())]).then(([orders, products]) => {
      setMetrics({ orders: orders.payload?.data, products: products.payload?.data });
    });
  }, [dispatch]);

  const orders = metrics?.orders;
  const recent = [...(orders || [])].sort((a,b)=>new Date(b.orderDate)-new Date(a.orderDate)).slice(0,5);
  const paid = orders?.filter(order=>order.paymentStatus==="paid").reduce((sum,order)=>sum+Number(order.totalAmount),0);
  const active = orders?.filter(order=>!["rejected","delivered"].includes(order.orderStatus)).length;

  return (
    <div className="store-enter mx-auto w-full max-w-7xl space-y-7">
      <h1 className="font-serif text-4xl">Store overview</h1>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[[Wallet,"Paid sales",paid == null ? null : money(paid),"orders"],[ShoppingBag,"Total orders",orders?.length,"orders"],
          [Truck,"Open orders",active,"orders"],[Package,"Products",metrics?.products?.length,"products"]].map(([Icon,title,value,path])=>
          <Link key={title} to={"/admin/"+path} className="shop-panel group min-w-0 transition hover:border-rose-300">
            <Icon className="mb-5 text-[#782940]" size={20}/>
            <p className="text-sm text-stone-500">{title}</p>
            <p className="mt-1 break-words text-xl font-semibold tracking-tight md:text-2xl">{value ?? (metrics ? "Unavailable" : "…")}</p>
          </Link>
        )}
      </div>
      <section className="shop-panel">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl">Recent orders</h2>
          <Link className="text-sm font-semibold text-[#52172a]" to="/admin/orders">View orders →</Link>
        </div>
        {recent.map(order=><div key={order._id} className="flex flex-wrap items-center gap-3 border-t py-4 text-sm">
          <div className="min-w-0 flex-1 basis-32"><strong>#{order._id.slice(-8).toUpperCase()}</strong>
            <p className="text-xs text-stone-500">{orderDate(order.orderDate)}</p>
          </div>
          <span className="order-badge" data-status={order.orderStatus}>{statusLabel(order.orderStatus)}</span>
          <span className="min-w-20 text-right font-semibold">{money(order.totalAmount)}</span>
        </div>)}
        {!recent.length && <p className="text-sm text-stone-500">{!metrics ? "Loading…" : orders ? "No orders yet" : "Could not load orders"}</p>}
      </section>
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl">Home banners</h2>
        <Button
          variant={showUploader ? "outline" : "default"}
          onClick={() => setShowUploader((prev) => !prev)}
        >
          {showUploader ? "Cancel" : "Add banner"}
        </Button>
      </div>

      {showUploader ? (
        <div className="space-y-4 rounded-lg border p-4">
          <ProductImageUpload
            imageFile={imageFile}
            setImageFile={setImageFile}
            uploadImageUrl={uploadedImageUrl}
            setUploadImageUrl={setUploadedImageUrl}
            setImageLoadingState={setImageLoadingState}
            imageLoadingState={imageLoadingState}
            isCustomStyling={true}
            // isEditMode={false}
          />
          <Button
            onClick={handleUploadFeatureImage}
            className="w-full"
            disabled={imageLoadingState || !uploadedImageUrl}
          >
            {imageLoadingState ? "Uploading..." : "Save Feature Image"}
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.isArray(featureImageList) && featureImageList.length > 0
          ? featureImageList
              .filter((item) => Boolean(item?.image))
              .map((featureImgItem) => (
                <div
                  key={featureImgItem?._id ?? featureImgItem?.image}
                  className="overflow-hidden rounded-2xl border bg-white"
                >
                  <img
                    src={featureImgItem.image}
                    alt="Feature"
                    className="h-[220px] w-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))
          : null}
      </div>
    </div>
  )
}

export default Dashboard
