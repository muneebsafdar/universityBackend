import mongoose from "mongoose";

const connectDB=async()=>{
   // mongodb://localhost:27017/college
   // SLZQV8MTxwyAuzML
   // mongodb+srv://muhammadasim123525:<db_password>@cluster0.2najc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
    try{
       const connection= await mongoose.connect("mongodb://localhost:27017/college");
    }
    catch(error){
       console.log(`Error: ${error}`);
    }
}

export default connectDB;



