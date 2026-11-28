import { Request, Response } from 'express';
import { User } from '../models/User';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../utils/sendEmails';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, adminSecret } = req.body; 
    
    // Strict validation against your unique Chico Technical Works secret
    if (!adminSecret || adminSecret !== process.env.ADMIN_REGISTRATION_SECRET) {
      return res.status(403).json({ error: "Access Denied: Invalid or missing administrator authorization key." });
    }

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Admin account already exists for this email" });
    }

    const hashedPassword = await argon2.hash(password);
    await User.create({ email, password: hashedPassword });
    
    // Trigger Brevo email notification upon successful admin registration
    await sendEmail({
      to: email,
      toName: 'Chico Technical Works Admin',
      subject: 'New Admin Account Created - Chico Technical Works',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2 style="color: #d97706;">Chico Technical Works | Admin Security</h2>
          <p>Hello,</p>
          <p>A new administrator account has been successfully registered for <b>Chico Technical Works</b> using this email address: <strong>${email}</strong>.</p>
          <p>If you initiated this setup, your backend environment is fully operational.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #666;">This is an automated notification from your secure backend server.</p>
        </div>
      `,
    });

    res.status(201).json({ message: 'Chico Technical Works Admin created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to register admin' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body; 

    const user = await User.findOne({ email });
    if (user && (await argon2.verify(user.password, password))) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET!, { expiresIn: '1d' });
      
      // Trigger Brevo email notification on every successful admin login
      await sendEmail({
        to: user.email,
        toName: 'Chico Technical Works Admin',
        subject: 'Security Alert: Admin Login Detected',
        htmlContent: `
          <div style="font-family: Arial, sans-serif; color: #333;">
            <h2 style="color: #2563eb;">Chico Technical Works | Security Alert</h2>
            <p>Hello,</p>
            <p>An administrator successfully logged into the Chico Technical Works management backend using: <strong>${user.email}</strong>.</p>
            <p><b>Time:</b> ${new Date().toUTCString()}</p>
            <p>If this was you, no further action is required. If you did not initiate this login, please secure your account immediately.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #666;">Automated notification from your secure backend server.</p>
          </div>
        `,
      });

      res.json({ token, email: user.email });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login error' });
  }
};

export const updateProfile = async (req: any, res: Response) => {
  try {
    const { email, currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ error: 'Email is already taken' });
      }
      user.email = email;
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required to set a new password' });
      }

      const isMatch = await argon2.verify(user.password, currentPassword);
      if (!isMatch) {
        return res.status(401).json({ message: 'Incorrect current password' });
      }

      user.password = await argon2.hash(newPassword);
    }

    await user.save();

    const token = jwt.sign(
      { id: user._id, email: user.email }, 
      process.env.JWT_SECRET!, 
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Profile updated successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating profile' });
  }
};

export const deleteAdmin = async (req: any, res: Response) => {
  try {
    const user = await User.findByIdAndDelete(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Admin account deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error deleting admin account' });
  }
};


// import { Request, Response } from 'express';
// import { User } from '../models/User';
// import argon2 from 'argon2';
// import jwt from 'jsonwebtoken';

// export const register = async (req: Request, res: Response) => {
//   try {
//     const { email, password, adminSecret } = req.body; 
    
//     // Strict validation against your unique Chico Technical Works secret
//     if (!adminSecret || adminSecret !== process.env.ADMIN_REGISTRATION_SECRET) {
//       return res.status(403).json({ error: "Access Denied: Invalid or missing administrator authorization key." });
//     }

//     if (!email || !password) {
//       return res.status(400).json({ error: "Email and password required" });
//     }

//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//       return res.status(400).json({ error: "Admin account already exists for this email" });
//     }

//     const hashedPassword = await argon2.hash(password);
//     await User.create({ email, password: hashedPassword });
    
//     res.status(201).json({ message: 'Chico Technical Works Admin created successfully' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Failed to register admin' });
//   }
// };

// export const login = async (req: Request, res: Response) => {
//   try {
//     const { email, password } = req.body; 

//     const user = await User.findOne({ email });
//     if (user && (await argon2.verify(user.password, password))) {
//       const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET!, { expiresIn: '1d' });
//       res.json({ token, email: user.email });
//     } else {
//       res.status(401).json({ message: 'Invalid credentials' });
//     }
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Login error' });
//   }
// };

// export const updateProfile = async (req: any, res: Response) => {
//   try {
//     const { email, currentPassword, newPassword } = req.body;

//     const user = await User.findById(req.user.id);
//     if (!user) {
//       return res.status(404).json({ message: 'User not found' });
//     }

//     if (email && email !== user.email) {
//       const emailExists = await User.findOne({ email });
//       if (emailExists) {
//         return res.status(400).json({ error: 'Email is already taken' });
//       }
//       user.email = email;
//     }

//     if (newPassword) {
//       if (!currentPassword) {
//         return res.status(400).json({ error: 'Current password is required to set a new password' });
//       }

//       const isMatch = await argon2.verify(user.password, currentPassword);
//       if (!isMatch) {
//         return res.status(401).json({ message: 'Incorrect current password' });
//       }

//       user.password = await argon2.hash(newPassword);
//     }

//     await user.save();

//     const token = jwt.sign(
//       { id: user._id, email: user.email }, 
//       process.env.JWT_SECRET!, 
//       { expiresIn: '1d' }
//     );

//     res.json({
//       message: 'Profile updated successfully',
//       token,
//       user: {
//         id: user._id,
//         email: user.email,
//       },
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Error updating profile' });
//   }
// };

// export const deleteAdmin = async (req: any, res: Response) => {
//   try {
//     const user = await User.findByIdAndDelete(req.user.id);
//     if (!user) {
//       return res.status(404).json({ message: 'User not found' });
//     }
//     res.json({ message: 'Admin account deleted successfully' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Error deleting admin account' });
//   }
// };