import ProductPhotos from "@/components/admin-view/ProductPhotos";
import { productImages } from "@/lib/productImages";
import CommonForm from "@/components/common/CommonForm";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { addProductFormControls } from "@/config";
import React, { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addNewProduct, fetchAllProduct } from "@/store/admin/product-slice";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import ProductTile from "@/components/admin-view/ProductTile";
import { updateProduct } from "@/store/admin/product-slice";
import { deleteProduct } from "@/store/admin/product-slice";

const initialFormData = {
  image: null,
  images: [],
  title: "",
  description: "",
  category: "",
  brand: "",
  price: "",
  salePrice: "",
  totalStock: "",
};

const Products = () => {
  const [openCreateProductDialog, setOpenCreateProductDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = uploading || saving;
  const photos = productImages(formData);
  const [currentEditProductId, setCurrentEditProductId] = useState(null);
  const [query,setQuery] = useState("");
  const { productList, isLoading } = useSelector((state) => state.adminProducts);


  const dispatch = useDispatch();

  function isformValid() {
    return !busy && photos.length > 0 && addProductFormControls.every(({ name }) =>
      name === "salePrice" || String(formData[name] ?? "").trim()
    );
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!isformValid()) return;
    setSaving(true);
    const product = { ...formData, image: photos[0], images: photos, salePrice: formData.salePrice || 0 };
    const result = await dispatch(currentEditProductId
      ? updateProduct({ id: currentEditProductId, formData: product })
      : addNewProduct(product));
    setSaving(false);
    if (!result.payload?.success) return toast.error(result.payload?.message || "Could not save product");
    toast.success(currentEditProductId ? "Product updated" : "Product added");
    dispatch(fetchAllProduct());
    setOpenCreateProductDialog(false);
    setCurrentEditProductId(null);
    setFormData(initialFormData);
  }

  function handleDelete(getCurrentProductId) {
    // Dispatch delete action
    //  console.log("Delete", getCurrentProductId);
     dispatch(deleteProduct(getCurrentProductId)).then((data) => {
      if (data?.payload?.success) {
        toast.success(data?.payload?.message || "Product deleted");
        dispatch(fetchAllProduct());
      } else {
        toast.error(
          data?.payload?.message || data?.error?.message || "Unable to delete product"
        );
      }
    });
  }


  useEffect(() => {
    dispatch(fetchAllProduct());
  }, [dispatch]);

  const visible = productList.filter(item=>[item.title,item.brand,item.category].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  // console.log(productList, "productList");

  return (
    <Fragment>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="mr-auto font-serif text-4xl">Products</h1>
        <input className="min-w-0 rounded-full border px-4 py-2 text-sm" type="search" aria-label="Search inventory" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search inventory"/>
        <Button
          onClick={() => setOpenCreateProductDialog(true)}
          className="rounded-full bg-[#52172a] px-5"
        >
          Add New Product
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {visible.length > 0
          ? visible.map((productItem) => (
              <ProductTile key={productItem._id}
                setFormData={setFormData}
                setOpenCreateProductDialog={setOpenCreateProductDialog}
                setCurrentEditProductId={setCurrentEditProductId}
                product={productItem}
                handleDelete={handleDelete}
              />
            ))
          : <p>{isLoading ? "Loading…" : "No matching products"}</p>}
      </div>
      <Toaster position="top-right" richColors />
      <div>
        <Sheet
          open={openCreateProductDialog}
           onOpenChange={() =>{
              if (busy) return;
              setOpenCreateProductDialog(false);
              setCurrentEditProductId(null);
              setFormData(initialFormData);
           }}
          
        >
          <SheetContent side="right" className="w-[94vw] overflow-auto sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>{currentEditProductId !== null ? "Edit Product" : "Add New Product"}</SheetTitle>
            </SheetHeader>
            <ProductPhotos photos={photos} busy={busy} setUploading={setUploading}
              onChange={images => setFormData(prev => ({ ...prev, images, image: images[0] || null }))} />
            <div className="py-6">
              <CommonForm
                onSubmit={onSubmit}
                formData={formData}
                setFormData={setFormData}
                buttonText={currentEditProductId !== null ? "Update" : "Add"}
                formControls={addProductFormControls}
                isBtnDisabled={ !isformValid()}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </Fragment>
  );
};

export default Products;
