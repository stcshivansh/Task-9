import React, { useEffect, useState } from 'react'
import {Page, LegacyCard, DataTable} from '@shopify/polaris';
{/* <h1>hellgho</h1> */}
const Home = () => {
  const [data,setData]=useState([]);
  const fetchData = async()=>{
    try {
        const response = await fetch("/api/webhooks/getWebhooksLogs");
        const result =await response.json();
        console.log(result)
        // if(!result.success){
        //   alert(result.message);
        //   return <div>Cannot display data</div>
        // }
        setData(result.map((ele)=>([ele.topic,ele?.webhookId?.id,new Date(ele.createdAt).toLocaleString(),ele.shop,JSON.stringify(ele.payload)])))
    } catch (error) {
      console.log(error)
    }
  }
  useEffect(()=>{
    fetchData()
  },[])
  return (
        <Page >
      <LegacyCard>
      <div style={{ width:"90vw", marginLeft:"-300px"}}>

        <DataTable
          columnContentTypes={[
             'text', 'text', 'text', 'text', 'text'
          ]}
          headings={[
            'Event type',
            'Webhoook id',
            'Timestamp',
            'Shop',
            'Payload'
          ]}
          rows={data}
        />
                
      </div>
      </LegacyCard>
    </Page>
    
  )
}

export default Home