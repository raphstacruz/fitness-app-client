// src/components/Sidebar.jsx
import { useState, useContext } from "react";
import { Button, Offcanvas, Nav } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import UserContext from '../context/UserContext';

export default function AppNavbar({ brand = "ROLLFIT" }) {
    const { user, authLoading } = useContext(UserContext);

    const [show, setShow] = useState(false);
    
    return (
        <>
            {/* Mobile header with toggle */}
            <div className="d-lg-none d-flex align-items-center justify-content-between p-3 border-bottom bg-light">
                <span className="fw-bold">{brand}</span>
                <Button
                variant="outline-secondary"
                className="navbar-toggler"
                onClick={() => setShow(true)}
                aria-label="Toggle sidebar"
                >
                <span className="navbar-toggler-icon" />
            </Button>
            </div>

            {/* Static sidebar (desktop) */}
            <aside className="d-none d-lg-flex flex-column bg-light border-end position-fixed top-0 start-0 vh-100 p-3" style={{ width: 240, zIndex: 1030 }}>
                <div className="mb-3">
                    <span className="fs-5">{brand}</span>
                </div>
                
                <Nav className="flex-column gap-1 sidebar-nav" variant="pills">
                    <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
                    <Nav.Link as={NavLink} to="/workouts">Workout</Nav.Link>
                    <hr />
                    {!authLoading && (
                        user?.id ? (
                            <Nav.Link as={NavLink} to="/logout">Logout</Nav.Link>
                        ) : (
                            <>
                            <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
                            <Nav.Link as={NavLink} to="/register">Register</Nav.Link>
                            </>
                        )
                    )}
                </Nav>
            </aside>

            {/* Offcanvas sidebar (mobile) */}
            <Offcanvas show={show} onHide={() => setShow(false)} placement="start">
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>{brand}</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body className="d-flex flex-column">
                    <Nav className="flex-column gap-1" onSelect={() => setShow(false)} variant="pills">
                        <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
                        <Nav.Link as={NavLink} to="/products">Products</Nav.Link>
                        <Nav.Link as={NavLink} to="/tasks">Tasks</Nav.Link>
                        
                        <hr />
                        {!authLoading && (
                            user?.id ? (
                                <Nav.Link as={NavLink} to="/logout">Logout</Nav.Link>
                            ) : (
                                <>
                                <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
                                <Nav.Link as={NavLink} to="/register">Register</Nav.Link>
                                </>
                            )
                        )}
                    </Nav>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    );
}
