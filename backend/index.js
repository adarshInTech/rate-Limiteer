import express from "express"
import cors from "cors"
import bcryptjs from "bcryptjs"
const app = express()
app.use(cors())
app.use(express.json())

const users = []
let numberOfRequestsForUser = {}



// setInterval resets count after ever 1 second 

setInterval(()=>{
  numberOfRequestsForUser = {}
},5000)

app.use((req, res, next)=>{
  const userId = req.headers["user-id"]
  try {

    if(!userId){
      return res.status(400).json(
        "user-id is required")
    }
     if(!numberOfRequestsForUser[userId]){
    numberOfRequestsForUser[userId] = 0
  }
  numberOfRequestsForUser[userId]++


  if(numberOfRequestsForUser[userId] > 5){
    return res.status(403).json({
      message : "rate limit exceeded"
    })
  }
  console.log(numberOfRequestsForUser)
  next()
 
  } catch (error) {
   next(error) 
  }
})


app.get("/users" , (req, res)=>{
  res.status(200).json({
    message : "Request Successful"
  })
})

app.post("/signup" , async(req, res ,next)=>{
  const username = req.body.username 
  const password = req.body.password
   
  try {
    if(!username || !password){
    return res.status(400).json("fields are required")
  }
  const hashedPassword = await bcryptjs.hash(password , 10)
  
 
  const userExists = users.find(u => u.username === username)

  if(userExists){return res.status(400).json({message : "user already exists"})}

   const newUser = {username, password :hashedPassword}

    users.push(newUser)
   
  res.status(200).json({message : "user created Successfully" ,
  newUser})

  } catch (error) {
    next(error)
  }
     


})

app.use((err, req, res,next)=>{
  if(err){
   res.status(400).json({message : err.message , success : false})
  }
  
})

app.listen(3000,()=>{
  console.log("server is running")
})
