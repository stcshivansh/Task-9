import { addMetaService, deleteMetaObject as deleteMeta, fetchMetaObjects , fetchProducts } from "../services/product.service.js";
import { validateKeyValueArray } from "../utils/validateInput.js";

export const getProducts =  async (req, res) => {
  try {
    const {first,startcursor,endcursor,last}= req.headers
    if(first && last)return res.status(400).json({message:"first or last is required"})
    if(!first && !last){
      const products = await fetchProducts(10);
      return res.status(200).json(products);
    }

    const after = endcursor || null;
    const before = startcursor || null;
    const products = await fetchProducts(first,after,last,before);

    return res.status(200).json({
      success:true,
      data:products,
      message:"Products fetched successfully"
    });

  } catch (error) {
    console.error("GraphQL error", error);
    return res.status(500).json({success:false, message: error.message });
  }
}
export const getMetaObjects =  async (req, res) => {
  try {
    const type = process.env.META_TYPE
    if(!type)throw new Error("Type not availaible")
    const metaobjects = await fetchMetaObjects(type);
    return res.status(200).json({
      success:true,
      data:metaobjects,
      message:"Meta Objects fetched successfully"
    });

  } catch (error) {
    console.error("GraphQL error", error);
    return res.status(500).json({success:false, message: error.message });
  }
}
export const deleteMetaObject =  async (req, res) => {
  try {
    const id = req.body.id
    if(!id){
      return res.status(400).json({
        success:false,
        message:"Metaobject id not availaible"
      })
    }
    const metaobjects = await deleteMeta(id);
    return res.status(200).json({
      success:true,
      data:metaobjects,
      message:"Meta Object Deleted successfully"
    });

  } catch (error) {
    console.error("GraphQL error", error);
    return res.status(500).json({success:false, message: error.message });
  }
}
export const addMetaObject =  async (req, res) => {
  try {
    const {imageUrl,redirectUrl,title}=req.body;
    const type = process.env.META_TYPE
    if( !redirectUrl|| !title|| !type){
      return res.status(400).json({
        success:false,
        message:"All fields are required"
      })
    }

    const metaobjects = await addMetaService(imageUrl,redirectUrl,title,type);
    if(metaobjects?.metaobjectCreate?.userErrors?.length>0){
      return res.status(400).json({
        success:false,
        message:metaobjects?.metaobjectCreate?.userErrors[0]?.message
      })
    }
  
    if(metaobjects?.errors?.length>0){
      return res.status(400).json({
        success:false,
        message:metaobjects?.errors[0]?.message
      })
      
    }
    return res.status(200).json({
      success:true,
      data:metaobjects,
      message:"Meta Object Created successfully"
    });

  } catch (error) {
    console.error("GraphQL error", error);
    return res.status(500).json({success:false, message: error.message });
  }
}