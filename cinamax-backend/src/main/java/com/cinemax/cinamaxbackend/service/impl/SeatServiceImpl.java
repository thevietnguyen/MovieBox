package com.cinemax.cinamaxbackend.service.impl;

import com.cinemax.cinamaxbackend.dto.Seat.SeatRequestDTO;
import com.cinemax.cinamaxbackend.dto.Seat.SeatResponseDTO;
import com.cinemax.cinamaxbackend.dto.Seat.SeatStatusDTO;
import com.cinemax.cinamaxbackend.entity.Room;
import com.cinemax.cinamaxbackend.entity.Seat;
import com.cinemax.cinamaxbackend.entity.Showtime;
import com.cinemax.cinamaxbackend.mapper.SeatMapper;
import com.cinemax.cinamaxbackend.repository.RoomRepository;
import com.cinemax.cinamaxbackend.repository.SeatRepository;
import com.cinemax.cinamaxbackend.repository.ShowtimeRepository;
import com.cinemax.cinamaxbackend.repository.TicketRepository;
import com.cinemax.cinamaxbackend.service.SeatHoldService;
import com.cinemax.cinamaxbackend.service.SeatService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class SeatServiceImpl implements SeatService {

    private final SeatRepository seatRepo;
    private final RoomRepository roomRepo;
    private final SeatMapper mapper;

    private final ShowtimeRepository showtimeRepo;
    private final TicketRepository ticketRepo;
    private final SeatHoldService seatHoldService;

    public SeatServiceImpl(SeatRepository seatRepo, RoomRepository roomRepo, ShowtimeRepository showtimeRepo, TicketRepository ticketRepo, SeatMapper mapper, SeatHoldService seatHoldService) {
        this.seatRepo = seatRepo;
        this.roomRepo = roomRepo;
        this.showtimeRepo = showtimeRepo;
        this.ticketRepo = ticketRepo;
        this.mapper = mapper;
        this.seatHoldService = seatHoldService;
    }

    @Override
    @Transactional(readOnly = true)
    public List<SeatResponseDTO> listByRoom(Long roomId) {
        return seatRepo.findByRoomId(roomId).stream().map(mapper::toDto).toList();
    }

    @Override
    public SeatResponseDTO create(SeatRequestDTO dto) {
        Room room = roomRepo.findById(dto.roomId()).orElseThrow();
        if (seatRepo.existsByRoomIdAndRowLabelAndSeatNumber(room.getId(), dto.rowLabel(), dto.seatNumber())) {
            throw new IllegalArgumentException("Seat exists in room");
        }
        Seat s = new Seat();
        s.setRoom(room);
        s.setRowLabel(dto.rowLabel());
        s.setSeatNumber(dto.seatNumber());
        s.setType(dto.type());
        return mapper.toDto(seatRepo.save(s));
    }

    @Override
    public void delete(Long id) {
        seatRepo.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SeatStatusDTO> getSeatStatusForShowtime(Long showtimeId) {
        Showtime showtime = showtimeRepo.findById(showtimeId)
                .orElseThrow(() -> new RuntimeException("Showtime not found"));
        List<Seat> allSeatsInRoom = seatRepo.findByRoomId(showtime.getRoom().getId());
        Set<Long> bookedSeatIds = ticketRepo.findBookedSeatIdsByShowtimeId(showtimeId);
        Set<Long> heldSeatIds = seatHoldService.getHeldSeatIds(showtimeId);
        return allSeatsInRoom.stream()
                .map(seat -> {
                    SeatStatusDTO dto = new SeatStatusDTO();
                    dto.setSeatId(seat.getId());
                    dto.setRowLabel(seat.getRowLabel());
                    dto.setSeatNumber(seat.getSeatNumber());

                    if (bookedSeatIds.contains(seat.getId())) {
                        dto.setStatus("BOOKED");
                    }
                    else if (heldSeatIds.contains(seat.getId())) {
                        dto.setStatus("HELD");
                    }
                    else {
                        dto.setStatus("AVAILABLE");
                    }

                    return dto;
                })
                .collect(Collectors.toList());
    }
}
