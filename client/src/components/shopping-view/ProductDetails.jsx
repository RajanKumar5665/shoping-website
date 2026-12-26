import ProductGallery from "./ProductGallery";
import { ShoppingCart } from "lucide-react";
import { money } from "@/lib/orders";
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

  const sale = details?.salePrice > 0 && details.salePrice < details.price;
  const sold = details?.totalStock === 0;
  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent aria-describedby={undefined} className="block w-[94vw] max-w-5xl overflow-hidden rounded-3xl border-0 p-0 sm:rounded-3xl [&>button]:right-5 [&>button]:top-2 [&>button]:rounded-full [&>button]:bg-white [&>button]:p-2 [&>button]:opacity-100 [&>button]:shadow-sm">
        <div className="grid max-h-[92dvh] grid-cols-1 overflow-y-auto md:grid-cols-[52%_48%]">
        <ProductGallery key={details?._id} product={details} />
        <div className="min-w-0 break-words p-5 md:px-8 md:py-10">
          <p className="shop-kicker mb-3">{[brandOptionsMap[details?.brand] || details?.brand, categoryOptionsMap[details?.category] || details?.category].filter(Boolean).join(" · ")}</p>
          <DialogTitle className="font-serif text-3xl font-normal leading-tight tracking-tight text-[#421423] md:text-4xl">{details?.title || "Product details"}</DialogTitle>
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
          <button disabled={sold} className="shop-action mb-5 w-full py-4" onClick={() => handleAddToCart(details._id)}>
            <ShoppingCart size={18}/> {sold ? "Sold out" : "Add to cart"}
          </button>
          {details?.description && <div className="mb-6">
            <h3 className="mb-2 font-medium">Product details</h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-stone-600">{details.description}</p>
          </div>}
          <Separator />

          <div className="min-w-0">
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
          </div>
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetails;
