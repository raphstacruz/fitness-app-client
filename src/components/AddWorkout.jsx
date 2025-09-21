import { useState } from 'react';
import { Form, Button, Spinner } from 'react-bootstrap';
import { Notyf } from 'notyf';

export default function AddWorkout({ onAdded }) {
  const notyf = new Notyf();
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      setLoading(true);
      const res = await fetch('https://fitness-api-1737.onrender.com/workouts/addWorkout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, duration })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data?.message || 'Failed to add workout');
      notyf.success('Workout added!');
      setName('');
      setDuration('');

      // notify parent to refresh workouts
      if (onAdded) onAdded();
    } catch (err) {
      notyf.error(err.message || 'Error adding workout');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group className="mb-3">
        <Form.Label>Workout Name</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter workout name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Duration</Form.Label>
        <Form.Control
          type="text"
          placeholder="e.g. 30 minutes"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          required
        />
      </Form.Group>

      <Button variant="primary" type="submit" disabled={loading}>
        {loading ? <Spinner size="sm" className="me-2" /> : null}
        Add Workout
      </Button>
    </Form>
  );
}
