var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var authRouter = require('./routes/auth');
var usersRouter = require('./routes/users');
var masterRouter = require('./routes/master');
var customerRouter = require('./routes/customer');
var discountRouter = require('./routes/discounts');
var inventoryRouter = require('./routes/inventory');
var salesRouter = require('./routes/sales');
var paymentsRouter = require('./routes/payments');
var logActivity = require('./middleware/logActivity');
var apiResponse = require('./middleware/apiResponse');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Response formatter standar API
app.use(apiResponse);

// Middleware untuk log aktivitas
app.use(logActivity);

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/auth', authRouter);
app.use('/master', masterRouter);
app.use('/customer', customerRouter);
app.use('/discounts', discountRouter);
app.use('/inventory', inventoryRouter);
app.use('/sales', salesRouter);
app.use('/payments', paymentsRouter);
// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || 500;
  const message = (err.expose || req.app.get('env') === 'development') ? err.message : 'Internal Server Error';
  const data = err.data || {};

  res.status(status).json({
    code: status,
    message,
    data
  });
});

module.exports = app;
