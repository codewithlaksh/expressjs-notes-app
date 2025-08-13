import { Router } from "express";
import passport from "passport";

const router = Router();

router.get("/google", passport.authenticate("google"));
router.get(
  "/callback/google",
  passport.authenticate("google", {
    failureRedirect: "/",
    successRedirect: "/",
  })
);

router.get("/logout", (req, res) => {
  if (req.user) {
    req.logout(() => {
      res.redirect("/");
    });
  } else {
    res.redirect("/");
  }
});

export { router as AuthRouter };
