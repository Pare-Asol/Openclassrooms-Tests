package com.openclassrooms.starterjwt.mapper;

import com.openclassrooms.starterjwt.dto.SessionDto;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.TeacherRepository;
import com.openclassrooms.starterjwt.repository.UserRepository;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Mappings;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Mapper(
        componentModel = "spring",
        imports = {
                Arrays.class,
                Collectors.class,
                Session.class,
                User.class,
                Collections.class,
                Optional.class,
                Objects.class
        }
)
public abstract class SessionMapper implements EntityMapper<SessionDto, Session> {

    @Autowired
    protected TeacherRepository teacherRepository;

    @Autowired
    protected UserRepository userRepository;

    @Mappings({
            @Mapping(source = "description", target = "description"),
            @Mapping(
                    target = "teacher",
                    expression = "java(sessionDto.getTeacher_id() != null ? this.teacherRepository.findById(sessionDto.getTeacher_id()).orElse(null) : null)"
            ),
            @Mapping(
                    target = "users",
                    expression = "java(Optional.ofNullable(sessionDto.getUsers()).orElseGet(Collections::emptyList).stream().map(id -> this.userRepository.findById(id).orElse(null)).filter(Objects::nonNull).collect(Collectors.toList()))"
            )
    })
    public abstract Session toEntity(SessionDto sessionDto);

    @Mappings({
            @Mapping(source = "description", target = "description"),
            @Mapping(source = "session.teacher.id", target = "teacher_id"),
            @Mapping(
                    target = "users",
                    expression = "java(Optional.ofNullable(session.getUsers()).orElseGet(Collections::emptyList).stream().map(User::getId).filter(Objects::nonNull).collect(Collectors.toList()))"
            )
    })
    public abstract SessionDto toDto(Session session);
}