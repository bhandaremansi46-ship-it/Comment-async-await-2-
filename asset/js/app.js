const comform = document.getElementById('comform')
const namecontrol = document.getElementById('name')
const emailcontrol = document.getElementById('email')
const bodycontrol = document.getElementById('body')
const comIdcontrol = document.getElementById('comId')
const addbtncom = document.getElementById('addbtncom')
const updatebtncom = document.getElementById('updatebtncom')
const comcontainer = document.getElementById('comcontainer')
const spinner = document.getElementById('spinner')
const cl = console.log

let comArr=[]

let base_url = 'https://comment-promise-gen-default-rtdb.asia-southeast1.firebasedatabase.app/'

let com_url=`${base_url}/comments.json`

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer : 3000
    })
}


function makeapicall(methodName,api_call,body=null){
    spinner.classList.remove('d-none')
    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()
        xhr.open(methodName,api_call)
        xhr.send(body ? JSON.stringify(body) : null)
        xhr.onload = function(){
            if(xhr.status >= 200 && xhr.status<= 299){

                let res=JSON.parse(xhr.response)
                resolve(res)
            }else{
                reject(xhr)
            }
        }
        xhr.onerror = function(){
            reject(xhr)
            spinner.classList.add('d-none')
        }
    })

}

 async function fetchcomm(){
    try{
        let res = await makeapicall('GET',com_url)
        for(const key in res){
            res[key].id = key
            comArr.unshift(res[key])
        }
        createcomments(comArr)


    }catch(err){
     snackbar(err,'error')
    }finally{
        spinner.classList.add('d-none')
    }
}
fetchcomm()


function createcomments(arr){
    let result = ''
    arr.forEach(com=>{
        result +=`<div class="col-md-3 mb-4" id="${com.id}">
                <div class="card card border-warning mb-3 h-100"style="max-width: 18rem;">
                     <div class="card-header text-warning">
                    <h3>${com.name}</h3>
                    <h5>${com.email}</h5>
                </div>
                <div class="card-body text-warning">
                   <p>${com.body}</p>
                  
                </div>
                <div class="card-footer d-flex justify-content-between align-items-center">
                    <button onclick="onedit('${com.id}')" class="btn btn-sm btn-info">Edit </button>
                    <button onclick="onremove('${com.id}')" class="btn btn-sm btn-success">Remove</button>
                </div>

                </div>
               
            </div> 
        
        
        `
        comcontainer.innerHTML=result
    })
}

async function onsubmit(ele){
    ele.preventDefault()
    let new_obj={
        name:namecontrol.value,
        email:emailcontrol.value,
        body:bodycontrol.value,
        comId:comIdcontrol.value
    }

    try{
        let res = await makeapicall('POST',com_url,new_obj)
        new_obj.id=res.name
        comArr.unshift(new_obj)

        createsinglecommcard(new_obj)
        comform.reset()

    }catch(err){
        snackbar(err,'error')

    }finally{
        spinner.classList.add('d-none')
    }
}
function createsinglecommcard(obj){
    let col = document.createElement('div')
    col.id=obj.id 
    col.className='col-md-3 mb-4'
    col.innerHTML=`
    <div class="card card border-warning mb-3 h-100" style="max-width: 18rem;">
                     <div class="card-header text-warning">
                    <h3>${obj.name}</h3>
                    <h5>${obj.email}</h5>
                </div>
                <div class="card-body text-warning">
                   <p>${obj.body}</p>
                  
                </div>
                <div class="card-footer d-flex justify-content-between align-items-center">
                    <button onclick="onedit('${obj.id}')" class="btn btn-sm btn-info">Edit </button>
                    <button onclick="onremove('${obj.id}')" class="btn btn-sm btn-success">Remove</button>
                </div>

                </div>
               
    `
comcontainer.prepend(col)

}

async  function onremove(id){
 let remove_id = id
 let remove_url =`${base_url}/comments/${remove_id}.json`
 try{
    let getConfirmed = await Swal.fire({
  title: `Are you sure you want to remove the  post with id ${remove_id} ?`,
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}) 
if(getConfirmed.isConfirmed){

     await makeapicall('DELETE',remove_url)

    document.getElementById(remove_id).remove()
}
   
 }catch(err){
    snackbar(err,'error')

 }finally{
    spinner.classList.add('d-none')
 }
}

async function onedit(id){
let edit_id = id
localStorage.setItem('edit_id',edit_id)
let edit_url = `${base_url}/comments/${edit_id}.json`
try{

    let res=  await makeapicall('GET',edit_url)
    namecontrol.value=res.name
    bodycontrol.value = res.body
    emailcontrol.value = res.email
    comIdcontrol.value = res.comId

    addbtncom.classList.add('d-none')
    updatebtncom.classList.remove('d-none')
}catch(err){

    snackbar(err,'error')
}finally{
    spinner.classList.add('d-none')
}
}

async function update(){

try{
    let update_id = localStorage.getItem('edit_id')
let update_obj = {
     name:namecontrol.value,
        email:emailcontrol.value,
        body:bodycontrol.value,
        comId:comIdcontrol.value,
        id:update_id
}
let update_url = `${base_url}/comments/${update_id}.json`
await makeapicall('PATCH',update_url,update_obj)
let card = document.getElementById(update_id)
card.querySelector('.card-header h3').innerHTML = update_obj.name
card.querySelector('.card-header h5').innerHTML = update_obj.email
card.querySelector('.card-body p').innerHTML = update_obj.body

addbtncom.classList.remove('d-none')
updatebtncom.classList.add('d-none')

comform.reset()
}catch(err){
    snackbar(err,'error')
}finally{
    spinner.classList.add('d-none')
}
}
comform.addEventListener('submit',onsubmit)
updatebtncom.addEventListener('click',update)