import { useState, useEffect, useContext, useMemo } from 'react';
import {
    Container, Row, Col, Card, Form, Button, InputGroup, Spinner
} from 'react-bootstrap';
import { Navigate, Link } from 'react-router-dom';
import { Notyf } from 'notyf';
import UserContext from '../context/UserContext';

export default function Login() {
    const notyf = useMemo(() => new Notyf(), []);
    const { user, setUser } = useContext(UserContext);
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [remember, setRemember] = useState(false);
    
    useEffect(() => {
        setIsActive(email.trim() !== '' && password.trim() !== '');
    }, [email, password]);
    
    async function authenticate(e) {
        e.preventDefault();
        if (!isActive || loading) return;
        
        try {
            setLoading(true);
            
            const res = await fetch('https://fitness-api-1737.onrender.com/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            
            if (data?.access) {
                // store token (respect "remember me" or just store; adjust as you like)
                localStorage.setItem('token', data.access);
                await retrieveUserDetails(data.access);
                
                setEmail('');
                setPassword('');
                notyf.success('Logged in successfully');
            } else if (data?.message === 'Incorrect email or password') {
                notyf.error('Incorrect credentials. Try again.');
            } else {
                notyf.error('User not found or login failed.');
            }
        } catch (err) {
            notyf.error('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    }
    
    async function retrieveUserDetails(token) {
        try {
            const res = await fetch('https://fitness-api-1737.onrender.com/users/details', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            
            // API sometimes returns either data.user._id or data._id — support both
            const userId = data?.user?._id ?? data?._id;
            const isAdmin = data?.user?.isAdmin ?? data?.isAdmin ?? false;
            
            if (userId) {
                setUser({ id: userId, isAdmin });
            } else {
                setUser({ id: null, isAdmin: false });
            }
        } catch {
            setUser({ id: null, isAdmin: false });
        }
    }
    
    if (user?.id) return <Navigate to="/" replace />;
    
    return (
        <div className="auth-hero">
            <Container className="min-vh-100 d-flex align-items-center justify-content-center py-5">
                <Row className="w-100 justify-content-center">
                    <Col xs={12} sm={10} md={8} lg={6} xl={5}>
                        <Card className="shadow-lg glass-card">
                            <Card.Body className="p-4 p-md-5">
                                <div className="text-center mb-4">
                                    <h1 className="h3 fw-bold mt-3 mb-1">Welcome back</h1>
                                    <p className="text-secondary mb-0">Log in to continue</p>
                                </div>
                            
                                <Form onSubmit={authenticate} noValidate>
                                    <Form.Group className="mb-3" controlId="userEmail">
                                        <Form.Label>Email</Form.Label>
                                        <Form.Control
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        autoComplete="email" onChange={(e) => setEmail(e.target.value)} required/>
                                    </Form.Group>
                                    
                                    <Form.Group className="mb-3" controlId="userPassword">
                                        <Form.Label>Password</Form.Label>
                                        <InputGroup>
                                            <Form.Control
                                            type={showPw ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            value={password}
                                            autoComplete="current-password"
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            />
                                            <Button
                                            type="button"
                                            variant="outline-secondary"
                                            onClick={() => setShowPw((s) => !s)}
                                            aria-label={showPw ? 'Hide password' : 'Show password'}
                                            >
                                            {showPw ? 'Hide' : 'Show'}
                                            </Button>
                                        </InputGroup>
                                    </Form.Group>
                                    
                                    <div className="d-grid">
                                        <Button
                                        variant="primary"
                                        type="submit"
                                        disabled={!isActive || loading}
                                        size="lg"
                                        >
                                        {loading ? (
                                            <>
                                            <Spinner size="sm" className="me-2" /> Signing in…
                                            </>
                                            ) : (
                                            'Sign in'
                                            )}
                                        </Button>
                                    </div>
                                </Form>
                        
                                <p className="text-center mt-4 mb-0">
                                    Don’t have an account?{' '}
                                    <Link to="/register">Create one</Link>
                                </p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
}
