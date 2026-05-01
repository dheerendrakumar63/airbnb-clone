import passport from "passport";

import User from "../models/user.js";
import ExpressError from "../utils/ExpressError.js";

const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);

    req.login(registeredUser, (err) => {
      if (err) {
        return next(err);
      }

      return res.status(201).json({
        success: true,
        message: "User registered",
        data: {
          id: registeredUser._id,
          username: registeredUser.username,
          email: registeredUser.email,
        },
      });
    });
  } catch (error) {
    const clientErrors = [
      "MissingPasswordError",
      "MissingUsernameError",
      "UserExistsError",
    ];
    const statusCode = clientErrors.includes(error.name) ? 400 : 500;
    next(new ExpressError(statusCode, error.message));
  }
};

const login = (req, res, next) => {
  const { username, password } = req.body ?? {};

  if (typeof username !== "string" || typeof password !== "string") {
    return next(new ExpressError(400, "Username and password are required"));
  }

  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(new ExpressError(401, "Invalid username or password"));
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          message: info?.message || "Invalid username or password",
          statusCode: 401,
        },
      });
    }

    return req.login(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr);
      }

      return res.json({
        success: true,
        message: "Logged in",
        data: {
          id: user._id,
          username: user.username,
          email: user.email,
        },
      });
    });
  })(req, res, next);
};

const logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    return res.json({
      success: true,
      message: "Logged out",
    });
  });
};

export { login, logout, signup };
