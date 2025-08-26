
export const validateKeyValueArray = async(arr)=>{
    return arr.every(obj =>
        Object.keys(obj).every(k => k === "key" || k === "value")
    );
}