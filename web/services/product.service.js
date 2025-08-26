import { apiConnector } from "./axios.js";
export const fetchProducts = async (first,after,last,before)=>{
  try {
    const query = `
      query ShopName($first: Int, $after: String, $last: Int, $before: String) {
        products(
          first: $first
          after: $after
          last: $last
          before: $before
        ) {
          edges {
            node {
              id
              title
              description
              handle
              variants(first: 100) {
                edges {
                  node {
                    id
                    sku
                    selectedOptions {
                      name
                      value
                    }
                    image {
                      url
                      altText
                    }
                  }
                }
              }
              media(first: 1) {
                edges {
                  node {
                    ... on MediaImage {
                      id
                      image {
                        url
                      }
                    }
                  }
                }
              }
            }
          }
          pageInfo {
            endCursor
            hasNextPage
            hasPreviousPage
            startCursor
          }
        }
      }
    `;
    const variables={
      
    }
    if(first){
      variables.first= +first,
      variables.after= after
    }
    if(last){
      variables.last= +last,
      variables.before=before
    }

    const countData = await apiConnector('POST',{query,variables})
    const edges = countData?.data?.products?.edges || [];
    const filteredData=  edges.map(edge => {
    const product = edge.node;

    return {
        id: product.id,
        title: product.title,
        handle:product.handle,
        description: product.description,
        variants: product.variants.edges.map(variantEdge => {
          const variant = variantEdge.node;
          return {
            id: variant.id,
            sku: variant.sku,
            options: variant.selectedOptions.map(opt => ({
              name: opt.name,
              value: opt.value,
            })),
            image:{
               url : variant?.image?.url || product?.media?.edges[0]?.node?.image?.url,
               altText: null
            },
          };
        })
      };
    });
    filteredData.push(countData?.data?.products?.pageInfo)
    return filteredData;

    } catch (error) {
        console.error("GraphQL error in service", error);
        throw error;
      }
    }
export const fetchMetaObjects = async(type)=>{
      try {
        const query = `
          query ferchProducts {
            metaobjects(first: 100, type: "qr_code_shivansh",reverse:true) {
              edges {
                node {
                  fields {
                    key
                    value
                  }
                  id
                }
              }
            }
          }
        `
        const countData = await apiConnector('POST',{query,variables:{type:type}})
        const filteredData = countData.data.metaobjects.edges.map(({ node }) => {
          const obj = {};
          node.fields.forEach(field => {
            obj[field.key] = field.value;
          });
          obj.id = node.id
          return obj;
        });

        return filteredData
      } 
      catch (error) {
        console.error("GraphQL error in service", error);
        throw error;
  }
}
export const deleteMetaObject = async(id)=>{
      try {
        const query = `
            mutation DeleteMetaobject($id: ID!) {
              metaobjectDelete(id: $id) {
                deletedId
                userErrors {
                  field
                  message
                  code
                }
              }
            }
        `
        const countData = await apiConnector('POST',{query,variables:{id:id}})
        return countData.data
      } 
      catch (error) {
        console.error("GraphQL error in service", error);
        throw error;
      }
    }
export const addMetaService = async(imageUrl,redirectUrl,title,type)=>{
  try {
        const query = `
            mutation CreateMetaobject($metaobject: MetaobjectCreateInput!) {
              metaobjectCreate(metaobject: $metaobject) {
                  metaobject {
                    handle
                    type
                    fields {
                      key
                      value
                    }
                  }
                  userErrors {
                    field
                    message
                    code
                  }
                }
              }
        `
        const variables = {
          metaobject:{
            type:type,
            fields: [
              {
                key: "title",
                value: title
              },
              {
                key: "image_url",
                value: imageUrl||""
              },
              {
                key: "redirect_url",
                value: redirectUrl
              }
            ]
          }
        };

    
        const countData = await apiConnector('POST',{query,variables})
        if(countData?.errors?.length>0){
          throw new Error(countData?.errors[0]?.message)
        }
        return countData.data
        
      } catch (error) {
          console.error("GraphQL error in service", error);
          throw error;
    
  }
}