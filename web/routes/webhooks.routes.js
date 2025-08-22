import { createCustomerWebhook, createFulfillmentWebhook, createOrderWebhook, updateProductWebhook,getWebLogs2,getWebLogs } from '../controllers/webhook.controller.js'

import express from 'express'
const router = express()

router.post('/order-create',createOrderWebhook)
router.post('/product-update',updateProductWebhook)
router.post('/customer-create',createCustomerWebhook)
router.post('/fulfillment-create',createFulfillmentWebhook)
router.get('/getWebhooksLogs',getWebLogs)
router.get('/urgent',getWebLogs2)
export default router;