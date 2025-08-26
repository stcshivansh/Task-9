import React, { useCallback, useEffect, useState } from 'react'
import { apiConnector } from '../../utils/apiconnector'
import { Button, Frame, Modal } from '@shopify/polaris'

const OpenModal = ({active,setActive,deleteMeta}) => {

    const handleChange = useCallback(() => {
      deleteMeta()
      setActive(!active)
    }, [active]);

    const activator = <Button onClick={handleChange}>Open</Button>;


  return (
     <div>
           <div style={{width:"100px",overflow:"hidden"}}>
            <Frame>
                <Modal
                // activator={activator}
                open={active}
                onClose={()=>setActive(false)}
                small
                title="Are you sure ?"
                primaryAction={{
                    content: 'Yes',
                    onAction: handleChange,
                }}
                secondaryActions={[
                    {
                    content: 'No',
                    onAction: ()=>setActive(false),
                    },
                ]}
                >

                </Modal>
            </Frame>
        </div>
    </div>
  )
}

export default OpenModal