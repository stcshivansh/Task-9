import { Button, DataTable, LegacyCard, Page, Thumbnail } from "@shopify/polaris"
import { useEffect, useRef, useState } from "react"
import { apiConnector } from "../../utils/apiconnector"
import OpenModal from "./Modal"
import { useNavigate } from "react-router-dom"
import {ClipLoader} from 'react-spinners'

const ShowQr = () => {
    const navigate = useNavigate()
    const [data,setData]= useState([])
    const [active, setActive] = useState(false);
    const [loading,setLoading]=useState(true)
    const ids=useRef(null)
    const getMeta = async()=>{
        setLoading(true)
        const response = await apiConnector('GET','/api/products/getMetaObjects')
        if(!response.success){
            return <div>
                Server side error occured
            </div>
        }
        setLoading(false)
        setData(response.data)
        console.log(response.data)
    }
    const deleteMeta = async()=>{
        const response = await apiConnector('DELETE','/api/products/deleteMetaObject',{id:ids.current})
        if(!response.success){
            alert(response.message)
            return;
        }
        else{
            alert(response.message)
        }
        getMeta()
    }
    const handleClick =(id)=>{
        console.log(id)
        ids.current =id;
        setActive(true)
    }
    const rows = data.map((product, index) => [
                index + 1,
                <Thumbnail
                source={product?.image_url || "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"}
                alt={product.variants?.[0]?.image?.altText || product.title}
                size="small"
                style={{ objectFit: "contain"}}
                />,
                product.title,
                <Button onClick={() =>handleClick(product.id)}>            
                    Delete
                </Button>,
            ]);
    useEffect(()=>{
        getMeta()
    },[])
    if(loading){
        return <div style={{display:'flex',width:"100vw",height:"100vh",justifyContent:'center',alignItems:"center"}}>
                    <ClipLoader/>
                </div>
    }
    return (
       <div>
        <Button onClick={()=>navigate('/components/homeqr')}>Go to Home</Button>
            <Page title="Sales by product">
                <LegacyCard>
                    <DataTable
                        columnContentTypes={["numeric", "text", "text", "text"]}
                        headings={["S No.", "Image", "Product Name", "Action"]}
                        rows={rows}
                    />
                </LegacyCard>
            </Page>
            <OpenModal active={active} setActive={setActive} deleteMeta={deleteMeta}/>
       </div>
    )
}

export default ShowQr