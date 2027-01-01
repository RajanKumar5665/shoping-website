import ProductGallery from "./ProductGallery";
import { CartAction, SaveHeart } from "./ShoppingActions";
import { money } from "@/lib/orders";
import React from "react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import { Input } from "../ui/input";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Label } from "../ui/label";
import StarRating from "../common/StarRating";
import { addReview, getReviews } from "@/store/shop/review-slice";

const ProductDetails = ({ productDetails }) => {
  const [reviewMsg, setReviewMsg] = React.useState("");
  const [rating, setRating] = React.useState(0);

  const details = productDetails?.data ?? productDetails;
  const {user} = useSelector((state) => state.auth);
  const [section,setSection] = React.useState("details");
  const { reviews } = useSelector((state) => state.shopReview);

  const dispatch = useDispatch();

  function handleRatingChange(getRating){
      setRating(getRating)
  }

  function handleAddReview() {
    const userId = user?._id || user?.userId || user?.id;
    if (!details?._id || !userId) return;

    dispatch(
      addReview({
        productId: details?._id,
        userId,
        userName: user?.userName,
        reviewMessage: reviewMsg,
        reviewValue: rating,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        setRating(0);
        setReviewMsg("");
        dispatch(getReviews(details?._id));
        toast.success("Review added successfully!");
      } else {
        toast.error(
          data?.payload?.message ||
            data?.error?.message ||
            "You can only review products you have purchased."
        );
      }
    });
  }

  React.useEffect(() => { if (details?._id) dispatch(getReviews(details._id)); }, [details?._id, dispatch]);

  const averageReview =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, reviewItem) => sum + (reviewItem?.reviewValue || 0), 0) /
        reviews.length
      : 0;

  const sale = details?.salePrice > 0 && details.salePrice < details.price;
  const sold = details?.totalStock === 0;
  return (
    <article className="product-spread grid overflow-clip rounded-3xl border bg-white md:grid-cols-[54%_46%]">
        <ProductGallery key={details?._id} product={details} />
        <div className="min-w-0 break-words p-5 md:px-8 md:py-10">
          <p className="shop-kicker mb-3">{[brandOptionsMap[details?.brand] || details?.brand, categoryOptionsMap[details?.category] || details?.category].filter(Boolean).join(" · ")}</p>
          <h1 className="font-serif text-3xl font-normal leading-tight tracking-tight text-[#421423] md:text-4xl">{details?.title || "Product details"}</h1>
          <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
            <span className="flex"><StarRating rating={averageReview} /></span>
            {reviews?.length ? averageReview.toFixed(1) + " / 5 (" + reviews.length + ")" : "Not yet rated"}
          </div>
          <div className="my-5 flex flex-wrap items-center gap-3">
            <strong className="text-3xl tracking-tight">{money(sale ? details.salePrice : details?.price)}</strong>
            {sale && <><del className="text-stone-500">{money(details.price)}</del>
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-[#852345]">{Math.round((1-details.salePrice/details.price)*100)}% off</span></>}
          </div>
          <p className={"mb-4 text-sm font-medium " + (sold ? "text-red-800" : "text-emerald-800")}>
            {sold ? "Out of stock" : details?.totalStock < 10 ? "Only " + details.totalStock + " left" : "In stock"}
          </p>
          <div className="mb-7 flex items-center gap-3"><CartAction product={details} className="shop-action flex-1 py-4"/><SaveHeart id={details._id}/></div>
          <div className="detail-tabs" data-reviews={section === "reviews"} role="group" aria-label="Product information">
            <button aria-pressed={section === "details"} onClick={()=>setSection("details")}>Details</button>
            <button aria-pressed={section === "reviews"} onClick={()=>setSection("reviews")}>Reviews ({reviews?.length || 0})</button>
          </div>
          {section === "details" && <div className="my-6"><h2 className="mb-3 font-serif text-2xl">About this product</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-stone-600">{details.description || "No description has been added yet."}</p>
          </div>}


          {section === "reviews" && <div className="min-w-0">
            <h2 className="font-serif text-2xl mt-5 mb-4">Reviews</h2>

              {reviews && reviews.length > 0 ? (
                <div className="grid gap-6">
                  {reviews.map((reviewItem) => (
                    <div
                      key={String(
                        reviewItem?._id || `${reviewItem?.userId}-${reviewItem?.createdAt}`
                      )}
                      className="flex gap-4"
                    >
                      <Avatar className="w-10 h-10 border">
                        <AvatarFallback>
                          {(reviewItem?.userName?.[0] || "U").toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid gap-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold">
                            {reviewItem?.userName || "User"}
                          </h3>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <StarRating rating={reviewItem?.reviewValue || 0} />
                        </div>
                        <p className="text-muted-foreground">
                          {reviewItem?.reviewMessage || ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-stone-500">No reviews yet.</p>
              )}
            
            {(user?._id || user?.userId || user?.id) && <div className="mt-5 flex-col flex gap-2 rounded-2xl bg-stone-50 p-4">
              <Label>Write a review</Label>
              <div className="flex gap-1">
                <StarRating rating={rating} handleRatingChange={handleRatingChange} />
              </div>
              <Input
                name="reviewMsg"
                value={reviewMsg}
                onChange={(e) => setReviewMsg(e.target.value)}
                placeholder="Write a review..."
              />
              <Button
                className="rounded-full bg-[#52172a]"
                onClick={handleAddReview}
                disabled={reviewMsg.trim() === "" || rating === 0}
              >
                Submit
              </Button>
            </div>}
          </div>}
        </div>
    </article>
  );
};

export default ProductDetails;
