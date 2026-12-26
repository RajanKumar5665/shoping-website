import React from "react";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import { Input } from "../ui/input";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import useAddToCart from "./useAddToCart";
import { toast } from "sonner";
import { setProductDetails } from "@/store/shop/products-slice";
import { Label } from "../ui/label";
import StarRating from "../common/StarRating";
import { addReview, getReviews } from "@/store/shop/review-slice";

const ProductDetails = ({ open, productDetails }) => {
  const [reviewMsg, setReviewMsg] = React.useState("");
  const [rating, setRating] = React.useState(0);

  const details = productDetails?.data ?? productDetails;
  const {user} = useSelector((state) => state.auth);
  const handleAddToCart = useAddToCart();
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

function handleDialogClose(){

    dispatch(setProductDetails());
    setRating(0);
    setReviewMsg("");
  }

  React.useEffect(() => {
    if (open && details?._id) {
      dispatch(getReviews(details._id));
    }
  }, [open, details?._id, dispatch]);

  const averageReview =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, reviewItem) => sum + (reviewItem?.reviewValue || 0), 0) /
        reviews.length
      : 0;

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 pt-10 sm:p-9 w-[94vw] max-w-5xl rounded-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogTitle className="sr-only">
          {details?.title ? `${details.title} details` : "Product details"}
        </DialogTitle>
        {/* Image Section */}
        <div className="relative self-start overflow-hidden rounded-2xl md:sticky md:top-0">
          <img
            src={details?.image}
            alt={details?.title}
            width={600}
            height={600}
            className="aspect-square max-h-[36vh] md:max-h-none md:aspect-[4/5] w-full object-contain bg-stone-50"
          />
        </div>

        {/* Details Section */}
        <div className="min-w-0 break-words">
          <p className="shop-kicker mb-2">{[brandOptionsMap[details?.brand] || details?.brand, categoryOptionsMap[details?.category] || details?.category].filter(Boolean).join(" · ")}</p>

          <div>
            <h1 className="font-serif text-4xl tracking-tight">{details?.title ?? "Product"}</h1>
            <p className="text-muted-foreground text-base leading-relaxed mb-5 mt-4">
              {details?.description ?? ""}
            </p>
          </div>

            {/* Price */}
          <div className="flex flex-row-reverse items-center justify-end gap-3">
            <p
              className={`text-xl font-medium text-stone-500 ${
                details?.salePrice > 0 ? "line-through" : ""
              }`}
            >
              ₹{details?.price ?? "0"}
            </p>
            {details?.salePrice > 0 ? (
              <p className="text-2xl font-bold text-[#52172a]">
                ₹{details?.salePrice}
              </p>
            ) : null}
          </div>

            {/* Rating */}
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-0.5">
              <StarRating rating={averageReview} />
            </div>
            <span className="text-sm text-muted-foreground">{reviews?.length ? averageReview.toFixed(1) + " / 5" : "Not yet rated"}</span>
          </div>

            {/* Button */}
          <div className="mt-5 mb-5">
            {details?.totalStock === 0 ? (
              <Button disabled className="w-full opacity-60 cursor-not-allowed">
                Out of Stock
              </Button>
            ) : (
              <Button
                className="w-full rounded-full bg-[#52172a] h-12"
                onClick={() =>
                  handleAddToCart(details?._id ?? details?.id)
                }
              >
                Add to Cart
              </Button>
            )}
          </div>


          <Separator />

          <div className="max-h-[300px] overflow-auto">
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
            
            {user?.userId && <div className="mt-10 flex-col flex gap-2">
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
                onClick={handleAddReview}
                disabled={reviewMsg.trim() === "" || rating === 0}
              >
                Submit
              </Button>
            </div>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetails;
