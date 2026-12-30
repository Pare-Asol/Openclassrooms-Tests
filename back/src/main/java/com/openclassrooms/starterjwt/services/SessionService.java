package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.dto.SessionDto;
import com.openclassrooms.starterjwt.exception.BadRequestException;
import com.openclassrooms.starterjwt.exception.NotFoundException;
import com.openclassrooms.starterjwt.mapper.SessionMapper;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.SessionRepository;
import com.openclassrooms.starterjwt.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SessionService {
    private final SessionRepository sessionRepository;

    private final SessionMapper sessionMapper;
    private final UserRepository userRepository;

    public SessionService(SessionRepository sessionRepository, UserRepository userRepository, SessionMapper sessionMapper) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
        this.sessionMapper = sessionMapper;
    }

    public SessionDto  create(Session session) {
        return sessionMapper.toDto(this.sessionRepository.save(session));
    }

    public void delete(Long id) {
        this.getById(id);
        this.sessionRepository.deleteById(id);
    }

    public List<SessionDto> findAll() {
        List<Session> sessions = this.sessionRepository.findAll();
        return sessions.stream().map(sessionMapper::toDto).toList();
    }

    public SessionDto getById(Long id) {
        Session session = this.sessionRepository.findById(id).orElseThrow(NotFoundException::new);
        return this.sessionMapper.toDto(session);
    }

    public SessionDto update(Long id, Session session) {
        session.setId(id);
        Session sessionSaved = this.sessionRepository.save(session);
        return this.sessionMapper.toDto(sessionSaved);
    }

    public void participate(Long id, Long userId) {
        Session session = this.sessionRepository.findById(id).orElse(null);
        User user = this.userRepository.findById(userId).orElse(null);
        if (session == null || user == null) {
            throw new NotFoundException();
        }

        boolean alreadyParticipate = session.getUsers().stream().anyMatch(o -> o.getId().equals(userId));
        if (alreadyParticipate) {
            throw new BadRequestException();
        }

        session.getUsers().add(user);

        this.sessionRepository.save(session);
    }

    public void noLongerParticipate(Long id, Long userId) {
        Session session = this.sessionRepository.findById(id).orElse(null);
        if (session == null) {
            throw new NotFoundException();
        }

        boolean alreadyParticipate = session.getUsers().stream().anyMatch(o -> o.getId().equals(userId));
        if (!alreadyParticipate) {
            throw new BadRequestException();
        }

        session.setUsers(session.getUsers().stream().filter(user -> !user.getId().equals(userId)).toList());

        this.sessionRepository.save(session);
    }
}
