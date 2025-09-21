import { Container, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="d-flex align-items-center">
      <Container className="text-center py-5">
        <h1 className="mb-3">Welcome to ROLLFIT</h1>
        <p className="text-muted mb-4">
          Track your workouts and stay on top of your fitness goals.
        </p>
        <Button
          variant="primary"
          size="lg"
          onClick={() => navigate('/workouts')}
        >
          Go to Workouts
        </Button>
      </Container>
    </div>
  );
}
