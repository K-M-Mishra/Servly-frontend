import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('Servly application flows', () => {
  it('renders homepage with dark theme default and toggles to light theme', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /Home services at your doorstep/i })).toBeInTheDocument()
    expect(document.documentElement.dataset.theme).toBe('dark')

    const toggle = screen.getByRole('button', { name: /Switch to light theme/i })
    fireEvent.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(screen.getByRole('button', { name: /Switch to dark theme/i })).toBeInTheDocument()
  })

  it('filters services by locality, toggles nearby zones, books a visit, and cancels it', async () => {
    render(<App />)

    const localitySelect = screen.getByLabelText(/Locality/i)
    fireEvent.change(localitySelect, { target: { value: 'Indira Nagar' } })
    fireEvent.click(screen.getByRole('button', { name: /Explore/i }))

    expect(screen.getByRole('heading', { name: 'Home services' })).toBeInTheDocument()
    expect(screen.getByText(/Indira Nagar, Lucknow · ₹0 travel/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Nearby areas/i }))
    expect(screen.getByText(/Near Indira Nagar · ₹49 travel/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /In my area/i }))
    fireEvent.click(screen.getByRole('button', { name: /Electrician/i }))

    expect(screen.getByRole('heading', { name: 'Electrician' })).toBeInTheDocument()
    expect(screen.getByText('Arjun Verma')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Book visit/i }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Plan your visit' })).toBeInTheDocument()
    })

    // Verify past-time validation when scheduling earlier today
    fireEvent.click(screen.getByRole('button', { name: /Schedule a slot/i }))
    const timeInput = screen.getByLabelText(/Preferred time/i)
    fireEvent.change(timeInput, { target: { value: '00:01' } })
    fireEvent.click(screen.getByRole('button', { name: /Confirm visit/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a future date and time.')

    // Switch back to earliest available and confirm
    fireEvent.click(screen.getByRole('button', { name: /Earliest available/i }))
    fireEvent.change(screen.getByLabelText(/Notes/i), { target: { value: 'Main MCB check' } })
    fireEvent.click(screen.getByRole('button', { name: /Confirm visit/i }))

    expect(screen.getByRole('heading', { name: 'Visit confirmed' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /View bookings/i }))
    expect(screen.getByRole('heading', { name: 'My bookings' })).toBeInTheDocument()
    expect(screen.getByText('Arjun Verma')).toBeInTheDocument()
    expect(screen.getByText(/Main MCB check/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText(/No visits scheduled yet/i)).toBeInTheDocument()
  })

  it('supports demo login, logout, rooms waitlist toggle, and about page navigation', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /Notify me/i }))
    expect(screen.getByRole('button', { name: /Added to waitlist/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Log in/i }))
    fireEvent.change(screen.getByLabelText(/Your name/i), { target: { value: 'Krishna' } })
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'krishna@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: /Continue to demo/i }))

    expect(screen.getByText('Krishna')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Log out/i }))
    expect(screen.getByRole('button', { name: /Log in/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'About' }))
    expect(screen.getByRole('heading', { name: 'About Servly' })).toBeInTheDocument()
  })
})
