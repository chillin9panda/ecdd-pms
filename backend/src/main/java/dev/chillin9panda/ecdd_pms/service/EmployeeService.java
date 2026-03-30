package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.Gender;
import dev.chillin9panda.ecdd_pms.model.DisabilityType;
import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.model.EmployeeStatus;
import dev.chillin9panda.ecdd_pms.model.EmploymentType;
import dev.chillin9panda.ecdd_pms.repository.DisabilityTypeRepository;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRepository;
import dev.chillin9panda.ecdd_pms.repository.EmployeeStatusRepository;
import dev.chillin9panda.ecdd_pms.repository.EmploymentTypeRepository;
import dev.chillin9panda.ecdd_pms.repository.IndividualDisabilityRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import dev.chillin9panda.ecdd_pms.request.EmployeeRequest;
import dev.chillin9panda.ecdd_pms.request.EmployeeStatusChangeLogRequest;
import dev.chillin9panda.ecdd_pms.request.EmploymentTypeChangeLogRequest;
import dev.chillin9panda.ecdd_pms.request.IndividualDisabilityRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * EmployeeService
 */
@Service
public class EmployeeService {
  private final EmployeeRepository employeeRepository;
  private final EmployeeStatusRepository employeeStatusRepository;
  private final EmploymentTypeRepository employmentTypeRepository;
  private final SecurityUtil securityUtil;
  private final EmploymentTypeChangeLogService employmentTypeChangeLogService;
  private final EmployeeStatusChangeLogService employeeStatusChangeLogService;
  private final UserService userService;
  private final UserRepository userRepository;
  private final IndividualDisabilityService individualDisabilityService;
  private final DisabilityTypeRepository disabilityTypeRepository;
  private final IndividualDisabilityRepository individualDisabilityRepository;

  public EmployeeService(
      EmployeeRepository employeeRepository,
      SecurityUtil securityUtil,
      EmployeeStatusRepository employeeStatusRepository,
      EmploymentTypeRepository employmentTypeRepository,
      EmployeeStatusChangeLogService employeeStatusChangeLogService,
      EmploymentTypeChangeLogService employmentTypeChangeLogService,
      UserService userService,
      UserRepository userRepository,
      IndividualDisabilityService individualDisabilityService,
      DisabilityTypeRepository disabilityTypeRepository,
      IndividualDisabilityRepository individualDisabilityRepository) {
    this.employeeRepository = employeeRepository;
    this.employeeStatusRepository = employeeStatusRepository;
    this.employmentTypeRepository = employmentTypeRepository;
    this.securityUtil = securityUtil;
    this.employmentTypeChangeLogService = employmentTypeChangeLogService;
    this.employeeStatusChangeLogService = employeeStatusChangeLogService;
    this.userService = userService;
    this.userRepository = userRepository;
    this.individualDisabilityService = individualDisabilityService;
    this.disabilityTypeRepository = disabilityTypeRepository;
    this.individualDisabilityRepository = individualDisabilityRepository;
  }

  @Transactional
  public Map<String, String> create(EmployeeRequest.Create request) {
    var employeeStatusOptional = employeeStatusRepository
        .findByIdAndIsActive(request.employeeStatusId(), true);
    var employmentTypeOptional = employmentTypeRepository
        .findByIdAndIsActive(request.employmentTypeId(), true);

    EmploymentType employmentType = null;
    EmployeeStatus employeeStatus = null;

    if (employeeStatusOptional.isPresent()) {
      employeeStatus = employeeStatusOptional.get();
    }

    if (employmentTypeOptional.isPresent()) {
      employmentType = employmentTypeOptional.get();
    }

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
        request.phoneNumber(),
        request.email(),
        request.address(),
        request.isDisabled(),
        employeeStatus,
        employmentType,
        securityUtil.getLoggedInUser()));

    if (null != employmentType) {
      employmentTypeChangeLogService.AddEntry(
          new EmploymentTypeChangeLogRequest.Create(
              employee,
              "New employee creation",
              null,
              employee.getEmploymentType()));
    }

    if (null != employeeStatus) {
      employeeStatusChangeLogService.AddEntry(
          new EmployeeStatusChangeLogRequest.Create(
              employee,
              "New employee creation",
              null,
              employee.getEmployeeStatus()));
    }

    if (request.isUser()) {
      userService.createUser(employee.getId());
    }

    if (request.isDisabled()) {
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
            emp.getCreatedDate(),
            emp.getEmploymentType().getName(),
            emp.getEmployeeStatus().getName()));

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
        List.of(
            Map.of("statusId", employee.getEmployeeStatus().getId().toString()),
            Map.of("statusName", employee.getEmployeeStatus().getName())),
        List.of(
            Map.of("employmentTypeId", employee.getEmploymentType().getId().toString()),
            Map.of("employmentTypeName", employee.getEmploymentType().getName())),
        List.of(
            Map.of("createdById", employee.getCreatedBy().getId().toString()),
            Map.of("username", employee.getCreatedBy().getUsername())),
        individualDisabilityService.getDisabilities(employee, null));
  }

  @Transactional
  public Map<String, String> changeEmploymentType(
      UUID employeeId, EmployeeRequest.ChangeEmploymentType request) {
    var employee = employeeRepository.findByIdAndIsDeleted(employeeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found"));
    var newEmpType = employmentTypeRepository
        .findByIdAndIsActive(request.employmentTypeId(), true)
        .orElseThrow(() -> new EntityNotFoundException("Employment type not found"));
    var oldEmpType = employee.getEmploymentType();

    employee.setEmploymentType(newEmpType);
    employeeRepository.save(employee);

    employmentTypeChangeLogService.AddEntry(
        new EmploymentTypeChangeLogRequest.Create(
            employee,
            request.reason(),
            oldEmpType,
            newEmpType));

    return Map.of("message", "Employment type changed");
  }

  @Transactional
  public Map<String, String> changeEmployeeStatus(
      UUID employeeId, EmployeeRequest.ChangeEmployeeStatus request) {
    var employee = employeeRepository.findByIdAndIsDeleted(employeeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found"));
    var oldStatus = employee.getEmployeeStatus();
    var newStatus = employeeStatusRepository
        .findByIdAndIsActive(request.employeeStatusId(), true)
        .orElseThrow(() -> new EntityNotFoundException("Employee status not found"));

    employee.setEmployeeStatus(newStatus);
    employeeRepository.save(employee);

    employeeStatusChangeLogService.AddEntry(
        new EmployeeStatusChangeLogRequest.Create(
            employee,
            request.reason(),
            oldStatus,
            newStatus));

    return Map.of("message", "Employee status changed");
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

    var empStatus = employee.getEmployeeStatus();
    var empType = employee.getEmploymentType();

    if (!empStatus.getId().equals(request.employeeStatusId())) {
      var oldEmpStatus = empStatus;
      empStatus = employeeStatusRepository
          .findByIdAndIsActive(request.employeeStatusId(), true)
          .orElseThrow(() -> new EntityNotFoundException("Employee Status not found"));

      employeeStatusChangeLogService.AddEntry(
          new EmployeeStatusChangeLogRequest.Create(
              employee,
              null,
              oldEmpStatus,
              empStatus));
    }

    if (!empType.getId().equals(request.employmentTypeId())) {
      var oldEmpType = empType;
      empType = employmentTypeRepository
          .findByIdAndIsActive(request.employmentTypeId(), true)
          .orElseThrow(() -> new EntityNotFoundException("Employment type not found"));

      employmentTypeChangeLogService.AddEntry(
          new EmploymentTypeChangeLogRequest.Create(
              employee,
              null,
              oldEmpType,
              empType));
    }

    return Map.of("message", "Employee update successfull");
  }

}
