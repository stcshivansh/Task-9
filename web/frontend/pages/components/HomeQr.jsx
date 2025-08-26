import React, { useEffect, useRef, useState } from 'react'
import {QRCodeSVG} from 'qrcode.react';
import { apiConnector } from '../../utils/apiconnector';
import {Page, LegacyCard, DataTable,Button, Thumbnail,Card, Text, TextField, Pagination, Modal, FormLayout, Link, Frame, Toast} from '@shopify/polaris';
import SingleChoice from './SingleChoics';
import {Redirect} from "@shopify/app-bridge/actions";
import { useNavigate } from 'react-router-dom';
import {ClipLoader} from 'react-spinners'

const HomeQr = () => {
    const navigate = useNavigate()

    const [data,setData]=useState([])
    const [toastActive, setToastActive] = useState(false)
    const [loading, setLoading] = useState(true);
    const [img,setImg]=useState({})
    const [page,setPage]=useState(0)
    const [isShow,setIsShow]=useState(false)
    const [selected, setSelected] = useState(['product']);
    const [isGenerated,setIsGenerated]=useState(false)
    const [dataUpload,setDataUpload] = useState({
        title:"",
        imageUrl:"",
        redirectUrl:""
    })
    const qrRef = useRef(null);

    const [pageDetail , setPageDetail]=useState({
        hasNextPage:false,
        hasPreviousPage:false
    })
    const handleDownload = () => {
    const svg = qrRef.current.querySelector("svg");
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.download = `${dataUpload.title || "qr-code"}.png`;
        link.href = pngFile;
        link.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgString)));
    };

    const handleClick = (obj)=>{

        let id = obj.id;
        id = id.split('/')
        id = id[id.length-1]
        obj.id = id;
        setImg(obj)
        setIsShow(true)


    }
    const addData = async(dataUpload)=>{
        try {
            console.log(dataUpload)
            const response = await apiConnector("POST","/api/products/addMetaObject",dataUpload)
            console.log(response)
            if(!response.success){
                alert("Api register field")
                return;
            }
            
        } catch (error) {
            console.log(error.message)
            alert("An error occured see console")
        }
    }
    const handleGenerateImage = ()=>{
        if (dataUpload.title === "") {
            setToastActive(true);
            setTimeout(() => {
                setToastActive(false);
            }, 2000);
            return;
        }
        let redirectUrl = "";
        if(selected[0]=='product'){
            redirectUrl = `https://test-store0077.myshopify.com/products/${img.handle}`;
        }
        else{
            redirectUrl = `https://test-store0077.myshopify.com/cart/${img.id}:1`;
        }
        const updatedData = {
            ...dataUpload,
            redirectUrl,
            imageUrl: img.imageUrl,
        };
          setDataUpload(prev => ({
                ...prev,
                redirectUrl,
                imageUrl: img.imageUrl.url,
            }));
        setDataUpload(updatedData); 
        addData(updatedData)
        setIsGenerated(true)
        
    }
    const toggleToastActive = () => setToastActive((active) => !active);
    const fetchData  = async(variable)=>{
        
        setLoading(true);
        try {
            let obj ={}

            console.log(variable=="prev")
            if(variable=="prev"){
                obj.last=10,
                obj.startcursor=pageDetail.startCursor
                setPage(page-1)
            }
            else{
                obj.first=10,
                obj.endcursor=pageDetail.endCursor
                setPage(page+1)
            }
            const response = await apiConnector("GET","/api/products/getProducts",{},obj)
            console.log(response)
            if(response.success){
                const pageDetail = response.data[response.data.length-1]
                setPageDetail(pageDetail);
                response.data.pop()
                setData(response.data)
            }
        } catch (error) {
            console.log(error.message)
            alert("An error occured see console")
        }finally {
            setLoading(false); 
        }
    }
    useEffect(()=>{
        fetchData()
    },[])
    
        const rows = data.map((product, index) => [
            (index + 1) + (page - 1) * 10,
            <div style={{ width: 40, height: 40 }}>
            <img
                src={product.variants[0]?.image?.url 
                || "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"}
                alt={product.variants[0]?.image?.altText || product.title}
                style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 4 }}
            />
            </div>,
            product.title,
            <Button onClick={() =>handleClick({
                handle:product.handle,
                id:product.variants[0]?.id,
                imageUrl:product.variants[0]?.image?.url||"https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg",
            })}>            
                Generate QR
            </Button>,
        ]);
    if(loading){
        return <div style={{display:'flex',width:"100vw",height:"100vh",justifyContent:'center',alignItems:"center"}}>
            <ClipLoader/>
        </div>
    }
    return (
            <Frame>
                {toastActive && (
                <Toast content="Please enter a QR name" onDismiss={toggleToastActive} />
                )}
        <div style={{}}>
            <Button onClick={()=>navigate('/components/showqr')}>Go to generated QR</Button>
            <Page title="Product">
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "1rem",
                            borderTop: "1px solid #e1e3e5",
                        }}
                        >
                        <Text variant="bodyMd" as="p">
                            Page {page || 1}
                        </Text>
                        <Pagination
                            hasPrevious={pageDetail?.hasPreviousPage}
                            onPrevious={() => !loading && fetchData("prev")}
                            hasNext={pageDetail?.hasNextPage}
                            onNext={() => !loading && fetchData("next")}
                            previousTooltip={loading ? "Loading..." : "Previous page"}
                            nextTooltip={loading ? "Loading..." : "Next page"}
                        />
                    </div>
                <LegacyCard>
                    <DataTable
                    columnContentTypes={["numeric", "text", "text", "text"]}
                    headings={["S No.", "Image", "Product Name", "Generate Qr"]}
                    rows={rows}
                    />
                </LegacyCard>
                </Page>

            {
                isShow &&
                <Modal
                open={isShow}
                onClose={() => {
                    setIsShow(false);
                    setIsGenerated(false);
                }}
                title={isGenerated ? "Your QR Code" : "Generate QR Code"}
                primaryAction={
                    !isGenerated
                    ? {
                        content: "Generate",
                        onAction: handleGenerateImage,
                        }
                    : null
                }
                secondaryActions={[
                    {
                    content: "Close",
                    onAction: () => {
                        setIsShow(false);
                        setIsGenerated(false);
                    },
                    },
                ]}
                >
                <Modal.Section>
                    {!isGenerated ? (
                    <FormLayout>
                        <TextField
                        label="QR name"
                        value={dataUpload.title}
                        onChange={(value) =>
                            setDataUpload((prev) => ({ ...prev, title: value }))
                        }
                        autoComplete="off"
                        />
                        <SingleChoice selected={selected} setSelected={setSelected} />
                    </FormLayout>
                    ) : (
                    <Card>
                        <Card.Section>
                            <Link url={dataUpload.redirectUrl} external>
                            {dataUpload.redirectUrl}
                            </Link>
                        </Card.Section>
                        <Card.Section>
                            <div
                            ref={qrRef}
                            style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}
                            >
                            <QRCodeSVG value={dataUpload.redirectUrl} size={200} />
                            </div>
                            <div style={{ display: "flex", justifyContent: "center" }}>
                            <Button onClick={handleDownload}>Download QR</Button>
                            </div>
                        </Card.Section>
                    </Card>

                    )}
                </Modal.Section>
                </Modal>
                }

        </div>
        </Frame>
    )
}

export default HomeQr