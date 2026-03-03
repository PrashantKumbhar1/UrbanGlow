const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');

// @route   POST /api/appointments
// @desc    Create new appointment
router.post('/', async (req, res) => {
  try {
    const {
      clientName,
      clientEmail,
      clientPhone,
      serviceName,
      servicePrice,
      stylistName,
      date,
      time,
    } = req.body;

    const appointment = await Appointment.create({
      client: {
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
      },
      service: {
        name: serviceName,
        price: servicePrice,
      },
      stylist: {
        name: stylistName,
      },
      schedule: {
        date: new Date(date),
        time,
      },
    });

    res.status(201).json({
      success: true,
      data: appointment,
      message: `Booking confirmed! ID: ${appointment.bookingId}`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/appointments
// @desc    Get all appointments (admin) or user's appointments
router.get('/', async (req, res) => {
  try {
    const { status, date, stylist, phone } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (date) filter['schedule.date'] = new Date(date);
    if (stylist) filter['stylist.name'] = stylist;
    if (phone) filter['client.phone'] = phone;

    const appointments = await Appointment.find(filter)
      .sort({ 'schedule.date': -1 })
      .limit(50);

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/appointments/slots
// @desc    Get available slots for a date & stylist
router.get('/slots', async (req, res) => {
  try {
    const { date, stylist } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date is required',
      });
    }

    const allSlots = [
      '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM',
      '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
      '06:00 PM', '07:00 PM',
    ];

    const bookedAppointments = await Appointment.find({
      'schedule.date': new Date(date),
      ...(stylist && { 'stylist.name': stylist }),
      status: { $nin: ['cancelled', 'no-show'] },
    });

    const bookedSlots = bookedAppointments.map((a) => a.schedule.time);
    const availableSlots = allSlots.map((slot) => ({
      time: slot,
      available: !bookedSlots.includes(slot),
    }));

    res.json({
      success: true,
      data: availableSlots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   PATCH /api/appointments/:id/status
// @desc    Update appointment status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;