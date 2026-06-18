import React, { useState } from 'react';
import axios from 'axios';
import { TextField, Button, Typography, Paper, Box, Link } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      const { role, user_id } = response.data;
      console.log('Extracted user_id:', user_id);
      localStorage.setItem('userId', user_id);
      console.log('Stored in localStorage:', localStorage.getItem('userId'));

      // Redirect based on role
      if (role === 'Admin') {
        navigate('/AdminHome');
      } else if (role === 'Doctor') {
        navigate('/DoctorHome');
      } else if (role === 'Patient') {
        navigate('/PatientHome');
      }
      else {
        alert('Role not recognized');
      }
    } catch (error) {
      alert('Invalid credentials');
    }
  };

  return (
    <Box 
      display="flex" 
      justifyContent="center" 
      alignItems="center" 
      height="100vh" 
      bgcolor="#f4f6f9"
    >
      <Paper elevation={3} sx={{ padding: 4, maxWidth: '100%', width: '100%' }}>
        <div class="container-fluid bg-primary py-5 hero-header mb-5">
        <div class="row py-3">
            <div class="col-12 text-center">
                <h1 class="display-3 text-white animated zoomIn">Login</h1>
                <div style={{maxWidth: '40%', marginLeft: '400px'}}>
        <TextField
          label="Email"
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          margin="normal"
                    style={{backgroundColor: '#ffffff'}}

        />
        <TextField
          label="Password"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
          margin="normal"
                    style={{backgroundColor: '#ffffff'}}

        />
        <Box display="flex" justifyContent="center" mt={2}>
          <Button variant="contained" color="secondary" onClick={handleLogin}>
            Login
          </Button>
        </Box>
        <Box mt={2} textAlign="center">
          <Typography variant="body2">
            Don't have an account?{' '}
            <Link href="/register" underline="hover">
              Register here
            </Link>
          </Typography>
          <Typography variant="body2" mt={1}>
            <Link href="/forgot-password" underline="hover">
              Forgot Password?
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

export default Login;
