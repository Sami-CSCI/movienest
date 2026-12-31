const genres = ["Action", "Sci-Fi", "Drama", "Comedy", "Animation"];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function checkText(errors, field, value, label, max) {
  if (value === "") errors[field] = `${label} is required`;
  else if (value.length > max) errors[field] = `${label} must be at most ${max} characters`;
}

function checkEmail(errors, value) {
  checkText(errors, "email", value, "Email", 150);
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    errors.email = "Enter a valid email";
  }
}

function validateSignup(body = {}) {
  const data = {
    name: clean(body.name),
    email: clean(body.email).toLowerCase(),
    password: typeof body.password === "string" ? body.password : "",
  };
  const errors = {};

  checkText(errors, "name", data.name, "Name", 100);
  checkEmail(errors, data.email);
  if (data.password.length < 8) errors.password = "Password must be at least 8 characters";
  else if (Buffer.byteLength(data.password) > 72) errors.password = "Password is too long";

  return { data, errors };
}

function validateMovie(body = {}) {
  const data = {
    title: clean(body.title),
    year: Number(body.year),
    genre: clean(body.genre),
    rating: Number(body.rating),
    duration: clean(body.duration),
    director: clean(body.director),
    description: clean(body.description),
    color1: clean(body.color1),
    color2: clean(body.color2),
    poster_url: clean(body.poster_url),
  };
  const errors = {};

  checkText(errors, "title", data.title, "Title", 150);
  checkText(errors, "duration", data.duration, "Duration", 20);
  checkText(errors, "director", data.director, "Director", 100);
  checkText(errors, "description", data.description, "Description", 2000);
  if (!genres.includes(data.genre)) errors.genre = "Choose a genre from the list";
  if (!Number.isInteger(data.year) || data.year < 1888 || data.year > 2100) {
    errors.year = "Enter a valid year";
  }
  if (!(data.rating > 0 && data.rating <= 10)) {
    errors.rating = "Rating must be more than 0 and at most 10";
  }
  if (!/^#[0-9a-f]{6}$/i.test(data.color1)) errors.color1 = "Choose a colour";
  if (!/^#[0-9a-f]{6}$/i.test(data.color2)) errors.color2 = "Choose a colour";
  // The poster is optional
  if (data.poster_url.length > 500) errors.poster_url = "Poster link must be at most 500 characters";
  else if (data.poster_url && !/^https:\/\/\S+$/i.test(data.poster_url)) {
    errors.poster_url = "Poster link must start with https://";
  }

  return { data, errors };
}

function validateMessage(body = {}) {
  const data = {
    name: clean(body.name),
    email: clean(body.email),
    subject: clean(body.subject),
    message: clean(body.message),
  };
  const errors = {};

  checkText(errors, "name", data.name, "Name", 100);
  checkEmail(errors, data.email);
  checkText(errors, "subject", data.subject, "Subject", 150);
  checkText(errors, "message", data.message, "Message", 2000);

  return { data, errors };
}

function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

module.exports = { clean, checkText, validateSignup, validateMovie, validateMessage, hasErrors };
