const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('../config/Db');

const AuthController = {
  login: async (req, res) => {
    const { username, password } = req.body;

    try {
      const user = await db.one('SELECT * FROM users WHERE username = $1', [username]);
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (isMatch) {
        const userId = user.id;
        const loginTime = new Date();
        const ipAddress = req.ip || req.connection.remoteAddress;
        const loginLog = await db.one('INSERT INTO user_login_logs (user_id, login_time, ip_address) VALUES ($1, $2, $3) RETURNING id', [userId, loginTime, ipAddress]);
        const token = jwt.sign({ id: user.id, email: user.email, loginId: loginLog.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        return res.apiSuccess({ token });
      } else {
        return res.apiError('Invalid credentials', 401);
      }
    } catch (error) {
      console.error('Login error:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },
  register: async (req, res) => {
    const { username, email, password } = req.body;

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.none('INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3)', [username, email, hashedPassword]);
      return res.apiSuccess({ message: 'User registered successfully' });
    } catch (error) {
      console.error('Registration error:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },
  logout: async (req, res) => {
    try {
      const { loginId } = req.user;
      const logoutTime = new Date();
      await db.none('UPDATE user_login_logs SET logout_time = $1, duration_minutes = EXTRACT(EPOCH FROM ($1 - login_time))/60 WHERE id = $2', [logoutTime, loginId]);
      return res.apiSuccess({ message: 'Logged out successfully' });
    } catch (error) {
      console.error('Logout error:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },
  forgotPassword: (req, res) => {
    // Handle forgot password logic here
    // You would typically generate a password reset token and send an email to the user
    // For simplicity, we will just return a message here
    // In a real implementation, you would also need to create a route to handle the password reset using the token
    // Example of generating a reset token (you would need to implement the actual email sending logic)
    const { email } = req.body;
    const resetToken = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '2m' });
    
    // Here you would send the resetToken to the user's email address
    console.log(`Password reset token for ${email}: ${resetToken}`);
    return res.apiSuccess({ resetToken, message: 'Password reset token generated. Check console for the token.' });
  },
    resetPassword: (req, res) => {
    // Handle reset password logic here
    // You would typically verify the reset token and allow the user to set a new password
    // For simplicity, we will just return a message here
    // In a real implementation, you would also need to verify the reset token and update the user's password in the database
    // Example of verifying the reset token (you would need to implement the actual token verification and password update logic)
    const { token, newPassword } = req.body;
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.apiError('Invalid or expired token', 400);
      }
      const email = decoded.email;
      // Hash the new password and update it in the database
      bcrypt.hash(newPassword, 10)
        .then(hashedPassword => {
          return db.none('UPDATE users SET password_hash = $1 WHERE email = $2', [hashedPassword, email]);
        })
        .then(() => {
          res.apiSuccess({ message: 'Password reset successfully' });
        })
        .catch(error => {
          console.error('Reset password error:', error);
          res.apiError('Internal Server Error', 500);
        });
    });
  } ,
  // verifyEmail: (req, res) => {
  //   // Handle email verification logic here
  //   res.send('Verify Email endpoint');
  // },
  tokenRefresh: (req, res) => {
    // Handle token refresh logic here
    // In a real implementation, you would verify the existing token and issue a new one if it's valid
    // Example of token refresh logic (you would need to implement the actual token verification and refreshing logic)
    const oldToken = req.headers.authorization.split(' ')[1];
    jwt.verify(oldToken, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.apiError('Invalid token', 401);
      }
      const newToken = jwt.sign({ id: decoded.id, email: decoded.email, loginId: decoded.loginId }, process.env.JWT_SECRET, { expiresIn: '24h' });
      return res.apiSuccess({ token: newToken });
    });
  }
};

module.exports = AuthController;