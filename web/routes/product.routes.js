import { addMetaObject, deleteMetaObject, getMetaObjects, getProducts } from "../controllers/product.controller.js";

import express from 'express'
const router = express()

router.get('/getProducts',getProducts)
router.get('/getMetaObjects',getMetaObjects)
router.delete('/deleteMetaObject',deleteMetaObject)
router.post('/addMetaObject',addMetaObject)

export default router