let cl = console.log;

const todoContainer = document.getElementById('todoContainer')
const todoForm = document.getElementById('todoForm')
const todo = document.getElementById('todo')
const userId = document.getElementById('userId')
const btnsubmit = document.getElementById('btnsubmit')
const btnupdate = document.getElementById('btnupdate')
const spinner = document.getElementById('spinner')


let base_url = `https://dummyjson.com`
let todos_url = `${base_url}/todos`

function togglesinner() {
    spinner.classList.toggle('d-none')
}

function snakbar(msg, icon) {
    Swal.fire({
        text: msg,
        icon: icon,
        timer: 2500
    });
}

function fetchtodos() {
    togglesinner()
    let xhr = new XMLHttpRequest()
    xhr.open('GET', todos_url, true)
    xhr.send(null)
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            createtodos(res.todos)
            togglesinner()
        } else {
            togglesinner()
            cl('something went wrong...')
        }
    }
}

fetchtodos()

//read
function createtodos(arr) {
    let result = ``
    arr.forEach((ele) => {
        result += `
                <div class="col-md-4 mb-3" id = "${ele.id}">
                    <div class="card">
                        <div class="card-body">
                            <h5>${ele.todo}</h5>
                            <p>User ID : ${ele.userId}</p>
                            <div class="card-footer d-flex justify-content-between">
                                <button onclick="onEdit(this)" class="btn btn-primary btn-sm">
                                    Edit
                                </button>
                                <button onclick="onRemove(this)" class="btn btn-danger btn-sm">
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
        `
    })
    todoContainer.innerHTML = result;
}

//create
function onsubmittodo(eve) {
    eve.preventDefault()
    let obj = {
        todo: todo.value,
        completed: false,
        userId: +userId.value
    }
    cl(obj)
    let posturl = `${base_url}/todos/add`
    let xhr = new XMLHttpRequest()
    xhr.open('POST', posturl, true)
    xhr.setRequestHeader("Content-Type", "application/json")
    xhr.send(JSON.stringify(obj))
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            let card = document.createElement('div')
            card.className = "col-md-4 mb-3"
            card.id = res.id
            card.innerHTML = `
            <div class="card">
                <div class="card-body">
                    <h5>${res.todo}</h5>
                    <p>User ID : ${res.userId}</p>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-primary btn-sm">
                            Edit
                        </button>
                        <button onclick="onRemove(this)" class="btn btn-danger btn-sm">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
            `

            todoContainer.prepend(card)
            snakbar(`The todo id added succeesfully..`, 'success')
        } else {

            console.log("Something went wrong")
            snakbar(`Something went wrong`, 'error')
        }
    }
}

//remove
function onRemove(eve) {
    let remove_id = eve.closest('.col-md-4').id
    Swal.fire({
        title: "Are you sure do you want to delete this todo item..",
        showCancelButton: true,
        confirmButtonText: "Remove",
    }).then((result) => {
        if (result.isConfirmed) {
            let remove_url = `${base_url}/todos/${remove_id}`

            togglesinner()
            let xhr = new XMLHttpRequest()
            xhr.open('DELETE', remove_url, true)
            xhr.send(null)
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status <= 299) {
                    let res = JSON.parse(xhr.response)

                    eve.closest('.col-md-4').remove()
                    togglesinner()
                    snakbar(`The item is removed successfully...`, 'success')
                } else {
                    togglesinner()
                    snakbar(`Something went wrong...`, 'error')
                }
            }
        }
    });
}

//edit
function onEdit(eve) {
    let edit_id = eve.closest('.col-md-4').id
    localStorage.setItem('edit_id', edit_id)
    let edit_url = `${base_url}/todos/${edit_id}`

    togglesinner()
    let xhr = new XMLHttpRequest()
    xhr.open('GET', edit_url, true)
    xhr.send(null)
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            todo.value = res.todo
            userId.value = res.userId

            btnsubmit.classList.add('d-none')
            btnupdate.classList.remove('d-none')

            togglesinner()
        } else {
            togglesinner()
        }
    }
}

//update
function onupdatetodo(eve) {
    let update_id = localStorage.getItem('edit_id')
    localStorage.removeItem('edit_id')

    let updated_obj = {
        todo: todo.value,
        userId: userId.value,
        id: update_id
    }

    let update_url = `${base_url}/todos/${update_id}`

    togglesinner()
    let xhr = new XMLHttpRequest()
    xhr.open('PATCH', update_url, true)
    xhr.send(JSON.stringify(updated_obj))
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            let card = document.getElementById(update_id)
            let h5 = card.querySelector('.card .card-body h5')
            h5.innerHTML = updated_obj.todo
            let p = card.querySelector('.card .card-body p')
            p.innerHTML = `User ID : ${updated_obj.userId}`

            todoForm.reset()

            btnsubmit.classList.remove('d-none')
            btnupdate.classList.add('d-none')

            togglesinner()
            snakbar(`the todo item is updated successfully...`, 'success')
        } else {
            togglesinner()
            snakbar(`something went wrong...`, 'error')
        }
    }
}

todoForm.addEventListener('submit', onsubmittodo)
btnupdate.addEventListener('click', onupdatetodo)

