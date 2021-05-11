const mongoose = require('mongoose')


const UserSchema = new mongoose.Schema({
    googleId:{
        type: String,
        required: true  
    },

    type:{
        type: String,
        required: true,
        enum: ['superAdmin','shopOwner','customer']  
    },
})

module.exports = mongoose.model("user",UserSchema)