let arr = [
    {
        key:"title",
        value:'hi'
    },
    {
        key:"title 2",
        value:'hi 2'
    },
]
for(let i of arr){
    for(let j in i){
        if(j=='key'||j=='value'){
            continue;
        }
        else{
            console.log(false)
            return "false"
        }
    }
}