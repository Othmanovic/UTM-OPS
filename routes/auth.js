const express = require("express");
const passport = require("passport");
const router = express.Router();

router.get("/google", passport.authenticate("google", { scope: ["profile"] }));

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    console.log('user is', req.user)
    res.redirect("/"+req.user.type+"/dashboard");
  }
);

router.get("/logout", (req,res)=>{
    req.logOut()
    res.redirect('/')    
});

module.exports = router;
