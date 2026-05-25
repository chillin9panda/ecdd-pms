package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.Gender;
import dev.chillin9panda.ecdd_pms.model.DisabilityType;
import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.model.IndividualDisability;
import dev.chillin9panda.ecdd_pms.repository.DisabilityTypeRepository;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRepository;
import dev.chillin9panda.ecdd_pms.repository.IndividualDisabilityRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import dev.chillin9panda.ecdd_pms.request.EmployeeRequest;
import dev.chillin9panda.ecdd_pms.request.IndividualDisabilityRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.StringOperations;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * EmployeeService
 */
@Service
public class EmployeeService {
  private final EmployeeRepository employeeRepository;
  private final SecurityUtil securityUtil;
  private final UserService userService;
  private final UserRepository userRepository;
  private final IndividualDisabilityService individualDisabilityService;
  private final DisabilityTypeRepository disabilityTypeRepository;
  private final IndividualDisabilityRepository individualDisabilityRepository;
  private final StringOperations stringOperations;

  public EmployeeService(
      EmployeeRepository employeeRepository,
      SecurityUtil securityUtil,
      UserService userService,
      UserRepository userRepository,
      IndividualDisabilityService individualDisabilityService,
      DisabilityTypeRepository disabilityTypeRepository,
      IndividualDisabilityRepository individualDisabilityRepository,
      StringOperations stringOperations) {
    this.employeeRepository = employeeRepository;
    this.securityUtil = securityUtil;
    this.userService = userService;
    this.userRepository = userRepository;
    this.individualDisabilityService = individualDisabilityService;
    this.disabilityTypeRepository = disabilityTypeRepository;
    this.individualDisabilityRepository = individualDisabilityRepository;
    this.stringOperations = stringOperations;
  }

  @Transactional
  public Map<String, String> create(EmployeeRequest.Create request) {
    String title = request.title();

    if (null == title || title.isBlank()) {
      title = request.gender().equals(Gender.Male) ? "Mr." : "Ms.";
    }

    var employee = employeeRepository.save(new Employee(
        title,
        request.firstName(),
        request.middleName(),
        request.lastName(),
        request.gender(),
        request.dateOfBirth(),
        request.phoneNumber(),
        request.email(),
        request.address(),
        request.isDisabled(),
        securityUtil.getLoggedInUser()));

    if (request.isUser()) {
      userService.createUser(employee.getId());
    }

    if (request.isDisabled() && !request.disabilityTypeIds().isEmpty()) {
      var disabilityTypeIds = request.disabilityTypeIds();
      if (1 == disabilityTypeIds.size()) {
        var disabilityType = disabilityTypeRepository
            .findByIdAndIsDeleted(disabilityTypeIds.getFirst(), false)
            .orElseThrow(() -> new EntityNotFoundException("Disability type not found."));

        if (!individualDisabilityRepository
            .existsByDisabilityTypeAndEmployeeAndIsDeleted(disabilityType, employee, false)) {

          individualDisabilityService.assignDisability(
              new IndividualDisabilityRequest.Assign(
                  employee,
                  null,
                  disabilityType,
                  null));
        }
      } else if (disabilityTypeIds.size() > 1) {
        List<DisabilityType> disabilityTypes = new ArrayList<>();

        for (var disabilityTypeId : disabilityTypeIds) {
          var disabilityTypeOpt = disabilityTypeRepository.findByIdAndIsDeleted(disabilityTypeId, false);
          if (disabilityTypeOpt.isPresent()
              && !individualDisabilityRepository
                  .existsByDisabilityTypeAndEmployeeAndIsDeleted(
                      disabilityTypeOpt.get(), employee, false)) {
            disabilityTypes.add(disabilityTypeOpt.get());
          }
        }

        if (!disabilityTypes.isEmpty()) {
          individualDisabilityService.assignDisability(
              new IndividualDisabilityRequest.Assign(
                  employee,
                  null,
                  null,
                  disabilityTypes));
        }

      }
    }

    return Map.of("message", "New employee created");
  }

  @Transactional
  public Map<String, String> deleteEmployee(UUID employeeId) {
    var employee = employeeRepository.findByIdAndIsDeleted(employeeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found."));

    employee.setDeleted(true);
    employee.setDeletedDate(LocalDateTime.now());
    employee.setDeletedBy(securityUtil.getLoggedInUser());
    employeeRepository.save(employee);

    var userOptional = userRepository.findByEmployeeAndIsDeleted(employee, false);
    if (userOptional.isPresent()) {
      var user = userOptional.get();
      userService.deleteUser(user);
    }

    return Map.of("message", "Employee deleted successfully");
  }

  public EmployeeResponse.Employees getEmployees(Pageable pageable) {
    var page = employeeRepository.findAllByIsDeleted(false, pageable);
    var employees = page.map(
        emp -> new EmployeeResponse.Employee(
            emp.getId(),
            emp.getTitle() + " " +
                emp.getFirstName() + " " +
                emp.getMiddleName() + " " +
                emp.getLastName(),
            emp.getPhoneNumber(),
            emp.getEmail(),
            emp.getCreatedDate()));

    return new EmployeeResponse.Employees(
        employees.getContent(),
        employees.getTotalElements(),
        employees.getTotalPages());
  }

  public EmployeeResponse.Detail getEmployeeById(UUID employeeId) {
    var employee = employeeRepository.findByIdAndIsDeleted(employeeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

    return new EmployeeResponse.Detail(
        employee.getId(),
        employee.getTitle(),
        employee.getFirstName(),
        employee.getMiddleName(),
        employee.getLastName(),
        employee.getGender().toString(),
        employee.getPhoneNumber(),
        employee.getEmail(),
        employee.getAddress(),
        employee.isDisabled(),
        employee.getCreatedDate(),
        null == employee.getCreatedBy() ? null
            : List.of(
                Map.of("createdById", employee.getCreatedBy().getId().toString()),
                Map.of("username", employee.getCreatedBy().getUsername())),
        individualDisabilityService.getDisabilities(employee, null));
  }

  @Transactional
  public Map<String, String> updateEmployee(EmployeeRequest.Update request) {
    var employee = employeeRepository.findByIdAndIsDeleted(request.id(), false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

    employee.setTitle(request.title());
    employee.setFirstName(request.firstName());
    employee.setMiddleName(request.middleName());
    employee.setLastName(request.lastName());
    employee.setGender(request.gender());
    employee.setPhoneNumber(request.phoneNumber());
    employee.setEmail(request.email());
    employee.setAddress(request.address());
    employee.setDisabled(request.isDisabled());

    employeeRepository.save(employee);

    var existingDisabilities = individualDisabilityRepository.findAllByEmployeeAndIsDeleted(
        employee,
        false);

    var requestedIds = new HashSet<>(request.disabilityTypeIds());

    var existingIds = existingDisabilities.stream()
        .map(d -> d.getDisabilityType().getId())
        .collect(Collectors.toSet());

    var updatedDisabilities = existingDisabilities.stream()
        .filter(d -> !requestedIds.contains(d.getDisabilityType().getId()))
        .collect(Collectors.toCollection(ArrayList::new));

    for (var d : updatedDisabilities) {
      d.setDeleted(true);
    }

    var idsToAdd = requestedIds.stream()
        .filter(id -> !existingIds.contains(id))
        .toList();

    var disabilities = disabilityTypeRepository.findAllByIdInAndIsDeleted(idsToAdd, false);

    var user = securityUtil.getLoggedInUser();

    for (var d : disabilities) {
      updatedDisabilities.add(new IndividualDisability(
          d,
          employee,
          null,
          user));
    }

    individualDisabilityRepository.saveAll(updatedDisabilities);

    return Map.of("message", "Employee update successfull");
  }

  public EmployeeResponse.EmployeesMinimal getEmployeesMinimal() {
    return new EmployeeResponse.EmployeesMinimal(
        employeeRepository.findAllByIsDeleted(false)
            .stream()
            .map(e -> new EmployeeResponse.EmployeeMinimal(
                e.getId(),
                stringOperations.contructNameFromObject(e),
                e.getPhoneNumber()))
            .toList());
  }

  public EmployeeResponse.EmployeesMinimal getNonUsers() {
    var employees = employeeRepository.findAllByIsDeleted(false);
    List<Employee> nonUsers = new ArrayList<>();
    for (var employee : employees) {
      if (!userRepository.existsByEmployeeAndIsDeleted(employee, false)) {
        nonUsers.add(employee);
      }
    }

    return new EmployeeResponse.EmployeesMinimal(
        nonUsers
            .stream()
            .map(e -> new EmployeeResponse.EmployeeMinimal(
                e.getId(),
                stringOperations.contructNameFromObject(e),
                e.getPhoneNumber()))
            .toList());
  }

  public long getTotalEmployeeCount() {
    return employeeRepository.count();
  }

  public long getEmployeeCountByIsActive(boolean isActive) {
    return employeeRepository.countByIsDeleted(isActive);
  }
}
