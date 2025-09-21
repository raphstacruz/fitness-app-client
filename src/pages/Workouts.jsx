import { useEffect, useState, useContext, useMemo } from 'react';
import {
  Container, Row, Col, Card, Badge, Spinner, Button, Modal
} from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import { Notyf } from 'notyf';
import UserContext from '../context/UserContext';
import AddWorkout from '../components/AddWorkout';

export default function Workouts() {
  const { user } = useContext(UserContext);
  const notyf = useMemo(() => new Notyf(), []);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  async function refresh() {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://fitness-api-1737.onrender.com/workouts/getMyWorkouts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data?.message || 'Failed to fetch workouts');
      setWorkouts(Array.isArray(data.workouts) ? data.workouts : []);
    } catch (err) {
      notyf.error(err.message || 'Error loading workouts.');
      setWorkouts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [notyf]);

  if (!user?.id) return <Navigate to="/login" replace />;

  async function markComplete(workoutId) {
    if (!workoutId) return;
    const token = localStorage.getItem('token');

    setBusyId(workoutId);
    setWorkouts(prev =>
      prev.map(w => w._id === workoutId ? { ...w, status: 'complete' } : w)
    );

    try {
      const res = await fetch(
        `https://fitness-api-1737.onrender.com/workouts/completeWorkoutStatus/${workoutId}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({})
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to update workout');

      notyf.success('Workout marked complete');
    } catch (err) {
      setWorkouts(prev =>
        prev.map(w => w._id === workoutId ? { ...w, status: 'pending' } : w)
      );
      notyf.error(err.message || 'Could not mark as complete');
    } finally {
      setBusyId(null);
    }
  }

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric'
      });
    } catch {
      return '';
    }
  };

  return (
    <div>
      <Container className="py-4 px-5 py-md-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="mb-0">My Workouts</h1>
          <Button id="addWorkout" variant="primary" onClick={() => setShowAdd(true)}>
            + Add Workout
          </Button>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center align-items-center py-5">
            <Spinner animation="border" role="status" />
            <span className="ms-2">Loading workouts…</span>
          </div>
        ) : workouts.length > 0 ? (
          <Row xs={1} sm={2} md={3} className="g-4">
            {workouts.map((w) => (
              <Col key={w._id}>
                <Card className="h-100 shadow-sm">
                  <Card.Body>
                    <Card.Title>{w.name}</Card.Title>
                    <Card.Text>
                      <strong>Duration:</strong> {w.duration}<br />
                      <strong>Date Added:</strong> {formatDate(w.dateAdded)}<br />
                      <strong>Status:</strong>{' '}
                      <Badge bg={w.status === 'complete' ? 'success' : 'secondary'}>
                        {w.status}
                      </Badge>
                    </Card.Text>
                  </Card.Body>
                  <Card.Footer className="d-flex justify-content-end">
                    {w.status === 'pending' ? (
                      <Button
                        variant="outline-success"
                        size="sm"
                        disabled={busyId === w._id}
                        onClick={() => markComplete(w._id)}
                      >
                        {busyId === w._id ? 'Updating…' : 'Mark Complete'}
                      </Button>
                    ) : (
                      <Badge bg="success" className="px-3 py-2">Done</Badge>
                    )}
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        ) : (
          <p className="text-center text-muted py-5">
            No workouts found. Start logging your workouts!
          </p>
        )}
      </Container>

      {/* Add Workout Modal */}
      <Modal show={showAdd} onHide={() => setShowAdd(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Workout</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <AddWorkout onAdded={() => { setShowAdd(false); refresh(); }} />
        </Modal.Body>
      </Modal>
    </div>
  );
}
