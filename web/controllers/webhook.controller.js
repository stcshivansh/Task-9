import WebhookSchema from '../models/webhook.model.js'
import WebhookId from '../models/webhookId.model.js'
import { apiConnector } from "../services/axios.js";
import { getATfromDB } from "../utils/getATfromDb.js";
import axios from 'axios';

export const createOrderWebhook = async (req,res) => {
    res.send("ok")
    try {
        console.log("Received webhook for ORDERS_CREATE inside controller")
        const webhookIdDoc = await WebhookId.findOne({topic:"ORDERS_CREATE"});
        const response = await WebhookSchema.create({
          topic:req.headers["x-shopify-topic"],
          shop:req.headers["x-shopify-shop-domain"],
          payload:req.body,
          webhookId: webhookIdDoc?._id || null,
        })
        
    } catch (error) {
        console.error(" Error creating order:", error);
    }
}
export const updateProductWebhook = async (req,res) => {
    res.send("ok")
    try {
        console.log("Received webhook for PRODUCTS_UPDATE inside controller")
        const webhookIdDoc = await WebhookId.findOne({topic:"PRODUCTS_UPDATE"});
        const response = await WebhookSchema.create({
          topic:req.headers["x-shopify-topic"],
          shop:req.headers["x-shopify-shop-domain"],
          payload:req.body,
          webhookId: webhookIdDoc?._id || null,
        })
    } catch (error) {
        console.error(" Error updating product wh:", error);
    }
}
export const createCustomerWebhook = async (req,res) => {
    res.send("ok")
    try {
        console.log("Received webhook for CUSTOMERS_CREATE inside controller")
        const webhookIdDoc = await WebhookId.findOne({topic:"CUSTOMERS_CREATE"});
        const response = await WebhookSchema.create({
          topic:req.headers["x-shopify-topic"],
          shop:req.headers["x-shopify-shop-domain"],
          payload:req.body,
          webhookId: webhookIdDoc?._id || null,
        })
    } catch (error) {
        console.error(" Error creating customer wh:", error);
    }
}
export const createFulfillmentWebhook = async (req,res) => {
    res.send("ok")
    try {
        console.log("Received webhook for FULFILLMENTS_CREATE inside controller")
        const webhookIdDoc = await WebhookId.findOne({topic:"FULFILLMENTS_CREATE"});
        const response = await WebhookSchema.create({
          topic:req.headers["x-shopify-topic"],
          shop:req.headers["x-shopify-shop-domain"],
          payload:req.body,
          webhookId: webhookIdDoc?._id || null,
        })
        const query =`
          mutation fulfillmentEventCreate($fulfillmentEvent: FulfillmentEventInput!) {
            fulfillmentEventCreate(fulfillmentEvent: $fulfillmentEvent) {
              userErrors {
                field
                message
              }
              fulfillmentEvent {
                id
                status
                message
              }
            }
          }
        `
        console.log("mongo response",response)
        const id = response?.payload?.admin_graphql_api_id
        if(!id){
          return res.json({success:false,message:"Fulfillent id not found"})
        }
        console.log("id is ",id)
        const variables = {
          fulfillmentEvent: {
            fulfillmentId: id,
            status: "OUT_FOR_DELIVERY"
          }
        }
        const result = await apiConnector('POST',{query,variables})
       const query2 =  `mutation FulfillmentTrackingInfoUpdate($fulfillmentId: ID!, $trackingInfoInput: FulfillmentTrackingInput!, $notifyCustomer: Boolean) {
          fulfillmentTrackingInfoUpdate(fulfillmentId: $fulfillmentId, trackingInfoInput: $trackingInfoInput, notifyCustomer: $notifyCustomer) {
            fulfillment {
              id
              status
              trackingInfo {
                company
                number
                url
              }
            }
            userErrors {
              field
              message
            }
          }
        }`
        let rand = Math.random()
        rand =(Math.ceil(rand*10000000))
        const variables2 = {
            fulfillmentId: id,
            notifyCustomer: false,
            trackingInfoInput: {
                company: "Other",
                number: `TEST-${rand}`
            }
        }
        
        const result2 =await apiConnector('POST',{query:query2,variables:variables2})
        // console.log(result)
        console.log(JSON.stringify(result2))
    } catch (error) {
        console.error(" Error creating fulfillment wh:", error);
    }
}
export const getWebLogs = async (req,res) => {
    try {
       const webHooks = await WebhookSchema.find({}).populate("webhookId", "id");
       return res.json(webHooks)
    } catch (error) {
        console.error(" Error fetching logs wh:", error);
    }
}
export const getWebLogs2 = async (req,res) => {
    try {
        const quantity = req.body.quantity;
        if(!quantity){
          return res.status(400).json({success:false,message:"please give quantity"})
        }
       const query =`
        query getIds{
          products(first: 100) {
            edges {
              node {
                id
                variants(first: 100) {
                  edges {
                    node {
                      inventoryItem {
                        id
                      }
                    }
                  }
                }
              }
            }
          }
        }

       `
       const result = await apiConnector('POST',{query})
       const transformed = result.data.products.edges.map(product => {
          return {
            productId: product.node.id,
            variants: product.node.variants.edges.map(
              v => v.node.inventoryItem.id
            )
          };
        });
        const query2 =`
            mutation setInventory($input: InventorySetQuantitiesInput!) {
                inventorySetQuantities(input: $input) {
                    userErrors {
                        field
                        message
                    }
                }
            }
        `
        for (const product of transformed) {
          for (const inventoryId of product.variants) {
            try {
              const response = await apiConnector("POST", {
                query: query2,
                variables: {
                  input: {
                    reason: "restock",
                    name: "available",
                    ignoreCompareQuantity: true,
                    quantities: [
                      {
                        inventoryItemId: inventoryId,
                        locationId: process.env.LOCATION_ID,
                        quantity: +quantity,
                      },
                    ],
                  },
                },
              });

              console.log("Updated", inventoryId, response?.data);
            } catch (err) {
              console.error("Error updating", inventoryId, err);
            }
          }
        }
        return res.send("done")
    } catch (error) {
        console.error(" Error fetching logs wh:", error);
    }
}


export  async function subscribeWebhook(topic,callbackUrl) {
  console.log(process.env.SHOP)
    let AT = await getATfromDB(process.env.SHOP)
  axios
    .request({
      method: "post",
      url: `https://${process.env.SHOP}/admin/api/2023-07/graphql.json`,
      headers: {
        "X-Shopify-Access-Token": `${AT}`,
        "Content-Type": "application/json",
      },
    //   topic: ORDERS_CREATE
      data: JSON.stringify({
        query: `mutation OrderCreateWebhook($topic: WebhookSubscriptionTopic!, $callbackUrl: URL!) {
          webhookSubscriptionCreate(
            topic: $topic
            webhookSubscription: {callbackUrl:  $callbackUrl, format: JSON}
          ) {
            userErrors {
              field
              message
            }
            webhookSubscription {
              callbackUrl
              createdAt
              id
              topic
            }
          }
        }`,
        variables: {topic, callbackUrl },
      }),
    })
    .then(async(response) => {
      console.log("data data",response?.data)
      const id =response?.data?.data?.webhookSubscriptionCreate?.webhookSubscription?.id
      const topic =response?.data?.data?.webhookSubscriptionCreate?.webhookSubscription?.topic
      const callbackUrl =response?.data?.data?.webhookSubscriptionCreate?.webhookSubscription?.callbackUrl
      if(id){
        console.log("mongo field updating or creating")
        const result =await WebhookId.findOneAndUpdate({topic},{
          topic,
          id,
          callbackUrl
        },{ new: true, upsert: true })
      }
      console.log("Response from api is ",JSON.stringify(response.data),null,2);
    })
    .catch((error) => {
      console.log(error);
    });
}

export async function registerWebhooks() {
  const host = process.env.HOST;

  const webhooks = [
    { topic: "ORDERS_CREATE", callbackUrl: `${host}/api/webhooks/order-create` },
    { topic: "PRODUCTS_UPDATE", callbackUrl: `${host}/api/webhooks/product-update` },
    { topic: "CUSTOMERS_CREATE", callbackUrl: `${host}/api/webhooks/customer-create` },
    { topic: "FULFILLMENTS_CREATE", callbackUrl: `${host}/api/webhooks/fulfillment-create` },
  ];

  for (const { topic, callbackUrl } of webhooks) {
    await subscribeWebhook(topic, callbackUrl);
  }
}
