const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const passport = require("passport");
const methodOverride = require('method-override')
const morgan = require("morgan");
const session = require("express-session");
const mongoose = require("mongoose");
const MongoStore = require("connect-mongo");
const connectDB = require("./config/db");
const exphbs = require("express-handlebars");
const PRODUCT = require('./models/Product')
const ORDER = require('./models/Order')

const nodemailer = require('nodemailer');


//load config
dotenv.config({ path: "./config/config.env" });

//passport config
require("./config/passport")(passport);

// load routes
const main = require("./routes/index");
const auth = require("./routes/auth");
// const stories = require("./routes/stories");
const app = express();

// body parser
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Method override
// app.use(
//   methodOverride(function (req, res) {
//     if (req.body && typeof req.body === 'object' && '_method' in req.body) {
//       // look in urlencoded POST bodies and delete it
//       let method = req.body._method
//       delete req.body._method
//       return method
//     }
//   })
// )

const port = process.env.PORT || 5000;
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// helpers
const {
  formatDate,
  stripTags,
  truncate,
  editIcon,
  select,
} = require('./helpers/hbs');
const nodemon = require("nodemon");

//view engine
app.engine(
  "hbs",
  exphbs({
    helpers: { formatDate, stripTags, truncate, editIcon, select },
    defaultLayout: "main",
    extname: "hbs",
  })
);
app.set("view engine", "hbs");

//sessions
app.use(
  session({
    secret: "keyboard cat",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI })
  })
);

//passport middlware
app.use(passport.initialize());
app.use(passport.session());

// Set global var
app.use(function (req, res, next) {
  res.locals.user = req.user || null
  next()
})

//nodemailer setup
// Step 1
let transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL || 'alessandroleonel24@gmail.com',
    // user: 'alessandroleonel24@gmail.com', 
    pass: process.env.PASSWORD || 'AbCd1234*'
    // pass: 'abCd1234*' 
  }
});

//static folder
app.use(express.static(path.join(__dirname, "public")));

// console.log('dirname is: ' + __dirname);
// for loop for the cutomer 
app.get('/customer/dashboard', async (req, res) => {
  try {
    const products = await PRODUCT.find({}).lean().populate('shopOwner');
    // console.log(products);
    res.render('customer/dashboard', { layout: false, products: products })

  } catch (error) {
    console.error(error);
  }
})

// get orders of shopOwner
app.get('/shopOwner/dashboard', async (req, res) => {
  try {
    const orders = await ORDER.find({}).lean().populate('product')
    console.log("orders");
    console.log(orders);
    res.render('shopOwner/dashboard', { layout: false, orders: orders })

  } catch (error) {
    console.error('Error is Bla Bla:', error);
  }
})



app.get('/shopOwner/dashboard', (req, res) => {
  res.render('shopOwner/dashboard', { layout: false })
})
app.get('/checkout/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const product = await PRODUCT.findById(id).lean();
    res.render('customer/checkout', { layout: false, product: product })

  } catch (error) {
    console.error(error);
  }
})
app.post('/buy', async (req, res) => {
  console.log(req.body);
  const { productId, numPages, matricNo, document } = req.body;
  const filename = document;

  try {
    const product = await PRODUCT.findById(productId).lean().populate('shopOwner')

    const orderData = { filename, numPages, matricNo }
    orderData.customer = req.user._id;
    orderData.product = productId;
    orderData.shopOwner = product.shopOwner._id;
    orderData.totalPrice = parseFloat(product.productPrice) * parseFloat(numPages);
    await ORDER.create(orderData);
    res.redirect('/customer/dashboard')
  } catch (error) {
    console.error(error);
  }
})

//routes
app.use("/", main);
app.use("/auth", auth);

// app.use("/stories", stories);

connectDB();

app.listen(
  port,
  console.log(
    `server running in ${process.env.NODE_ENV} mode,  on port ${port}  `
  )
);


// // //////////////////////////////////

// const router = express.Router()
// const {ensureAuth , ensureGuest} = require('../middleware/auth')
// // const Story = require('../models/Story')


// // router.get('/',ensureGuest,(req,res)=>{
// //      res.render("login",{
// //           layout:'login'
// //      })
// // })

// router.get('/',(req,res)=>{
//      res.send('login');
// })


// router.get('/dashboard',ensureAuth,async (req,res)=>{
//      res.json(req.user)
//      // try {
//      //      const stories =  await Story.find({user: req.user.id}).lean()

//      //      res.render("dashboard",{
//      //           name: req.user.displayName,
//      //           image: req.user.image,
//      //           stories: stories
//      //      })
//      // } catch (error) {
//      //      console.error(error);
//      //      res.render('error/404')
//      // }

// })

// Nodemailer implementation 


app.post('/mail', async (req, res) => {
  console.log(req.body);
  // const email= req.body.email
  // const message= req.body.message
  const { email, message } = req.body;
  // Step 2
  let mailOptions = {
    from: 'alessandroleonel24@gmail.com',
    to: 'redhwanaltal@gmail.com',
    subject: email,
    text: message
  };

  transporter.sendMail(mailOptions, (err, data) => {
    if (err) {
      console.log('Error occurs', err);
      res.send("Email not sent")
    }
    consol.log('Email sent, Voilla!');
    res.send("Email sent")
  });
})







