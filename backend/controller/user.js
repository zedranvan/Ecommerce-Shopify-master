const express = require("express");
const path = require("path");
const User = require("../model/user");
const { upload } = require("../multer");
const ErrorHandler = require("../utils/ErrorHandler");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const sendToken = require("../utils/jwtToken");
const { isAuthenticated, isAdmin } = require("../middleware/auth");

const router = express.Router();

// Admin: create user (buyer) directly without activation
router.post(
  "/admin-create-user",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      if (!name?.trim() || !email?.trim() || !password) {
        return next(new ErrorHandler("Name, email and password are required.", 400));
      }
      if (password.length < 4) {
        return next(new ErrorHandler("Password must be at least 4 characters.", 400));
      }
      const existing = await User.findOne({ email: email.trim().toLowerCase() });
      if (existing) {
        return next(new ErrorHandler("A user with this email already exists.", 400));
      }
      const user = await User.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        avatar: "default-avatar.png",
      });
      res.status(201).json({
        success: true,
        message: "User created successfully. They can log in with the given email and password.",
        user: { _id: user._id, name: user.name, email: user.email },
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.post("/create-user", upload.single("file"), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const userEmail = await User.findOne({ email });

    if (userEmail) {
      // if user already exits account is not create and file is deleted
      const filename = req.file.filename;
      const filePath = `uploads/${filename}`;
      fs.unlink(filePath, (err) => {
        if (err) {
          console.log(err);
          res.status(500).json({ message: "Error deleting file" });
        }
      });

      return next(new ErrorHandler("User already exits", 400));
    }

    const filename = req.file.filename;
    const fileUrl = path.join(filename);

    const user = {
      name: name,
      email: email,
      password: password,
      avatar: fileUrl,
    };

    const activationToken = createActivationToken(user);

    const activationUrl = `http://localhost:3000/activation/${activationToken}`;

    // send email to user
    try {
      await sendMail({
        email: user.email,
        subject: "Activate your account",
        message: `Hello  ${user.name}, please click on the link to activate your account ${activationUrl} `,
      });
      res.status(201).json({
        success: true,
        message: `please check your email:- ${user.email} to activate your account!`,
      });
    } catch (err) {
      return next(new ErrorHandler(err.message, 500));
    }
  } catch (err) {
    return next(new ErrorHandler(err.message, 400));
  }
});

// create activation token
const createActivationToken = (user) => {
  // why use create activatetoken?
  // to create a token for the user to activate their account  after they register
  return jwt.sign(user, process.env.ACTIVATION_SECRET, {
    expiresIn: "5m",
  });
};

// activate user account
router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { activation_token } = req.body;

      const newUser = jwt.verify(
        activation_token,
        process.env.ACTIVATION_SECRET
      );
      if (!newUser) {
        return next(new ErrorHandler("Invalid token", 400));
      }
      const { name, email, password, avatar } = newUser;

      let user = await User.findOne({ email });

      if (user) {
        return next(new ErrorHandler("User already exists", 400));
      }
      user = await User.create({
        name,
        email,
        avatar,
        password,
      });
      sendToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// login user
router.post(
  "/login-user",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return next(new ErrorHandler("Please provide the all filelds", 400));
      }
      const user = await User.findOne({ email }).select("+password");
      // +password is used to select the password field from the database

      if (!user) {
        return next(new ErrorHandler("user doesn't exits", 400));
      }

      // compare password with database password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return next(
          new ErrorHandler("Please provide the correct inforamtions", 400)
        );
      }
      if (user.banned) {
        return res.status(403).json({
          success: false,
          message: "Your account has been suspended for violating platform rules.",
          banned: true,
          unbanRequest: user.unbanRequest,
        });
      }
      sendToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// load user
router.get(
  "/getuser",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { token } = req.cookies;
      if (!token) {
        return res.status(200).json({ success: false, message: "Please login to continue", user: null });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(200).json({ success: false, message: "Please login to continue", user: null });
      }

      return res.status(200).json({ success: true, user });
    } catch (error) {
      return res.status(200).json({ success: false, message: "Please login to continue", user: null });
    }
  })
);

// log out user
router.get(
  "/logout",
  catchAsyncErrors(async (req, res, next) => {
    try {
      res.cookie("token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
      });
      res.status(201).json({
        success: true,
        message: "Log out successful!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update user info
router.put(
  "/update-user-info",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { email, password, phoneNumber, name } = req.body;

      /* The line `const user = await User.findOne({ email }).select("+password");` is querying the database
to find a user with the specified email address. The `select("+password")` part is used to include
the password field in the returned user object. By default, the password field is not selected when
querying the database for security reasons. However, in this case, the password field is needed to
compare the provided password with the stored password for authentication purposes. */
      const user = await User.findOne({ email }).select("+password");

      if (!user) {
        return next(new ErrorHandler("User not found", 400));
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return next(
          new ErrorHandler("Please provide the correct information", 400)
        );
      }

      user.name = name;
      user.email = email;
      user.phoneNumber = phoneNumber;

      await user.save();

      res.status(201).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update user avatar
router.put(
  "/update-avatar",
  isAuthenticated,
  upload.single("image"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const existsUser = await User.findById(req.user.id);

      const existAvatarPath = `uploads/${existsUser.avatar}`;

      fs.unlinkSync(existAvatarPath); // Delete Priviuse Image

      const fileUrl = path.join(req.file.filename); // new image

      /* The code `const user = await User.findByIdAndUpdate(req.user.id, { avatar: fileUrl });` is
        updating the avatar field of the user with the specified `req.user.id`. It uses the
        `User.findByIdAndUpdate()` method to find the user by their id and update the avatar field
        with the new `fileUrl` value. The updated user object is then stored in the `user` variable. */
      const user = await User.findByIdAndUpdate(req.user.id, {
        avatar: fileUrl,
      });

      res.status(200).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update user addresses
router.put(
  "/update-user-addresses",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);

      const sameTypeAddress = user.addresses.find(
        (address) => address.addressType === req.body.addressType
      );
      if (sameTypeAddress) {
        return next(
          new ErrorHandler(`${req.body.addressType} address already exists`)
        );
      }

      const existsAddress = user.addresses.find(
        (address) => address._id === req.body._id
      );

      if (existsAddress) {
        Object.assign(existsAddress, req.body);
      } else {
        // add the new address to the array
        user.addresses.push(req.body);
      }

      await user.save();

      res.status(200).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// delete user address
router.delete(
  "/delete-user-address/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const userId = req.user._id;
      const addressId = req.params.id;

      //   console.log(addressId);

      await User.updateOne(
        {
          _id: userId,
        },
        { $pull: { addresses: { _id: addressId } } }
      );

      const user = await User.findById(userId);

      res.status(200).json({ success: true, user });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update user password
router.put(
  "/update-user-password",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id).select("+password");

      const isPasswordMatched = await user.comparePassword(
        req.body.oldPassword
      );

      if (!isPasswordMatched) {
        return next(new ErrorHandler("Old password is incorrect!", 400));
      }

      /* The line `if (req.body.newPassword !== req.body.confirmPassword)` is checking if the value of
    `newPassword` in the request body is not equal to the value of `confirmPassword` in the request
    body. This is used to ensure that the new password entered by the user matches the confirmation
    password entered by the user. If the two values do not match, it means that the user has entered
    different passwords and an error is returned. */
      if (req.body.newPassword !== req.body.confirmPassword) {
        return next(
          new ErrorHandler("Password doesn't matched with each other!", 400)
        );
      }
      user.password = req.body.newPassword;

      await user.save();

      res.status(200).json({
        success: true,
        message: "Password updated successfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// find user infoormation with the userId
router.get(
  "/user-info/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);

      res.status(201).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// all users --- for admin
router.get(
  "/admin-all-users",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const users = await User.find().sort({
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        users,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// delete users --- admin
router.delete(
  "/delete-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return next(
          new ErrorHandler("User is not available with this id", 400)
        );
      }

      await User.findByIdAndDelete(req.params.id);

      res.status(201).json({
        success: true,
        message: "User deleted successfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// --- Admin: warn / ban user & unban requests ---

// warn user (send message)
router.post(
  "/admin-warn-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) return next(new ErrorHandler("User not found", 404));
      if (user.role === "Admin") return next(new ErrorHandler("Cannot warn admin", 400));
      const { message } = req.body;
      if (!message || !message.trim()) return next(new ErrorHandler("Message is required", 400));
      user.warnings = user.warnings || [];
      user.warnings.push({ message: message.trim(), adminId: req.user._id.toString(), createdAt: new Date() });
      await user.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, user, message: "Warning sent" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// ban user
router.put(
  "/admin-ban-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) return next(new ErrorHandler("User not found", 404));
      if (user.role === "Admin") return next(new ErrorHandler("Cannot ban admin", 400));
      const { reason } = req.body;
      user.banned = true;
      user.bannedAt = new Date();
      user.bannedReason = reason || "Violation of platform rules";
      user.unbanRequest = { status: "", reason: "", requestedAt: null, reviewedAt: null, reviewedBy: "", adminNote: "" };
      await user.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, user, message: "User banned" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get unban requests (users)
router.get(
  "/admin-unban-requests-users",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const users = await User.find({ banned: true, "unbanRequest.status": "pending" })
        .select("name email bannedAt bannedReason unbanRequest createdAt")
        .sort({ "unbanRequest.requestedAt": -1 });
      res.status(200).json({ success: true, users });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// approve unban user
router.put(
  "/admin-approve-unban-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) return next(new ErrorHandler("User not found", 404));
      if (user.unbanRequest?.status !== "pending") return next(new ErrorHandler("No pending unban request", 400));
      user.banned = false;
      user.bannedAt = undefined;
      user.bannedReason = undefined;
      const ur = user.unbanRequest || {};
      user.unbanRequest = { status: "approved", reason: ur.reason, requestedAt: ur.requestedAt, reviewedAt: new Date(), reviewedBy: req.user._id.toString(), adminNote: req.body.adminNote || "" };
      await user.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, user, message: "Unban approved" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// reject unban user
router.put(
  "/admin-reject-unban-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) return next(new ErrorHandler("User not found", 404));
      if (user.unbanRequest?.status !== "pending") return next(new ErrorHandler("No pending unban request", 400));
      const ur = user.unbanRequest || {};
      user.unbanRequest = { status: "rejected", reason: ur.reason, requestedAt: ur.requestedAt, reviewedAt: new Date(), reviewedBy: req.user._id.toString(), adminNote: req.body.adminNote || "" };
      await user.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, user, message: "Unban rejected" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// user: submit unban request (when logged in)
router.post(
  "/submit-unban-request",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user) return next(new ErrorHandler("User not found", 404));
      if (!user.banned) return next(new ErrorHandler("Account is not banned", 400));
      if (user.unbanRequest?.status === "pending") return next(new ErrorHandler("You already have a pending unban request", 400));
      const { reason } = req.body;
      user.unbanRequest = { status: "pending", reason: reason || "", requestedAt: new Date(), reviewedAt: null, reviewedBy: "", adminNote: "" };
      await user.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, user, message: "Unban request submitted" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// banned user: submit unban request by email+password (no login)
router.post(
  "/banned-submit-unban-request",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { email, password, reason } = req.body;
      if (!email || !password) return next(new ErrorHandler("Email and password required", 400));
      const user = await User.findOne({ email }).select("+password");
      if (!user) return next(new ErrorHandler("Invalid credentials", 400));
      const valid = await user.comparePassword(password);
      if (!valid) return next(new ErrorHandler("Invalid credentials", 400));
      if (!user.banned) return next(new ErrorHandler("Account is not banned", 400));
      if (user.unbanRequest?.status === "pending") return next(new ErrorHandler("You already have a pending unban request", 400));
      user.unbanRequest = { status: "pending", reason: reason || "", requestedAt: new Date(), reviewedAt: null, reviewedBy: "", adminNote: "" };
      await user.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, message: "Unban request submitted. We will review it shortly." });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
