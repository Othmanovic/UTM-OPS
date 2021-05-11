var GoogleStrategy = require("passport-google-oauth20").Strategy;
const mongoose = require("mongoose");
const USER = require("../models/User");
const SHOPOWNER = require("../models/Shop");
const CUSTOMER = require("../models/Customer");

module.exports = function (passport) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/auth/google/callback",
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await USER.findOne({googleId: profile.id}).lean()
          console.log(user);

          if (user) {
            done(null, user)
          } else {

            const newUser = { googleId: profile.id, type: "customer" }
            const addedUser = await USER.create(newUser);
            if (addedUser.type=="shopOwner" ) {
              const shopOwner = {
                shopName: profile.displayName,
                user: addedUser._id
              }
              await SHOPOWNER.create(shopOwner);
            }else if(addedUser.type=="customer"){
              const customerInfo = {
                displayName: profile.displayName,
                image:profile.photos[0].value,
                user: addedUser._id,
              }
              await CUSTOMER.create(customerInfo);
            }
            
            done(null, user)
          }


        } catch (error) {
          console.log(error);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    console.log('serializeUser',user);
    done(null, user._id);
  });

  passport.deserializeUser((id, done) => {

    USER.findById(id, (err, user) => done(err, user));
  });
};
