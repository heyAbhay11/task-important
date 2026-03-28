import mongoose from 'mongoose'

const connectToDb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("connected to Db")
    }
    catch (err) {
        console.log("Error connecting to Db",err)
    }
}

export default connectToDb