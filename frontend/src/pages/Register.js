import React, { useState } from 'react';
import axios from 'axios';
import { TextField, Button, Typography, Paper, Box, Link, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) newErrors.name = 'Name is required';
    else if (name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) newErrors.email = 'Email is required';
    else if (!emailRegex.test(email)) newErrors.email = 'Invalid email format';

    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    const aadharRegex = /^\d{12}$/;
    if (!aadharNumber) newErrors.aadharNumber = 'Aadhar number is required';
    else if (!aadharRegex.test(aadharNumber)) newErrors.aadharNumber = 'Aadhar number must be 12 digits';

    if (!gender) newErrors.gender = 'Gender is required';

    if (!dob) newErrors.dob = 'Date of birth is required';
    else {
      const today = new Date();
      const birthDate = new Date(dob);
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 13) newErrors.dob = 'Must be at least 13 years old';
      if (birthDate > today) newErrors.dob = 'Date of birth cannot be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      await axios.post('http://localhost:5000/api/auth/register', {
        name: name.trim(),
        email,
        password,
        aadhar_number: aadharNumber,
        gender,
        dob,
      });
      navigate('/');
      alert('Registration successful');
    } catch (error) {
      alert('Registration failed');
    }
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="100%"
      bgcolor="#f4f6f9"
    >
      <Paper elevation={3} sx={{ padding: 4, maxWidth: '100%', width: '100%' }}>
        <div class="container-fluid bg-primary py-5 hero-header mb-5">
        <div class="row py-3">
            <div class="col-12 text-center">
                <h1 class="display-3 text-white animated zoomIn">Register</h1>
                <div style={{maxWidth: '40%', marginLeft: '400px'}}>
      
        <TextField
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={!!errors.name}
          helperText={errors.name}
          fullWidth
          margin="normal"
          style={{backgroundColor: '#ffffff'}}
        />
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={!!errors.email}
          helperText={errors.email}
          fullWidth
          margin="normal"
          style={{backgroundColor: '#ffffff'}}
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={!!errors.password}
          helperText={errors.password}
          fullWidth
          margin="normal"
          style={{backgroundColor: '#ffffff'}}
        />
        <TextField
          label="Aadhar Number"
          value={aadharNumber}
          onChange={(e) => setAadharNumber(e.target.value.replace(/\D/g, ''))}
          error={!!errors.aadharNumber}
          helperText={errors.aadharNumber}
          inputProps={{ maxLength: 12 }}
          fullWidth
          margin="normal"
          style={{backgroundColor: '#ffffff'}}
        />
        <TextField
          label="Gender"
          select
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          error={!!errors.gender}
          helperText={errors.gender}
          fullWidth
          margin="normal"
          style={{backgroundColor: '#ffffff'}}
        >
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
        <TextField
          label="Date of Birth"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          error={!!errors.dob}
          helperText={errors.dob}
          fullWidth
          margin="normal"
          style={{backgroundColor: '#ffffff'}}
          InputLabelProps={{
            shrink: true,
          }}
        />
        <Box display="flex" justifyContent="center" mt={2}>
          <Button variant="contained" color="secondary" onClick={handleRegister}>
            Register
          </Button>
        </Box>
        <Box mt={2} textAlign="center">
          <Typography variant="body2">
            Already registered?{' '}
            <Link href="/" underline="hover">
              Login here
            </Link>
          </Typography>
        </Box>
        </div>
            </div>
        </div>
    </div>
      </Paper>
    </Box>
  );
};

export default Register;
