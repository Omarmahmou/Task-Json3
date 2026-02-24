$(function () {
  let emptyArray = [];

  function getApiData() {
    $.ajax({
      url: "https://jsonplaceholder.typicode.com/users",
      method: "GET",
      success: function (data) {
        emptyArray = data;
        renderUsers(emptyArray);
        resetForm();
      },
      error: function (err) {
        console.error("error", err);
      },
    });
  }
  getApiData();
  function renderUsers(users) {
    $("#usersTable").empty();
    let trElements = "";
    $.each(users, (index, user) => {
      trElements += `
        <tr id="row-${user.id}">
        <td>${user.id}</td>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>
               <button class="editBtn" data-id="${user.id}">Edit</button>
              <button class="deleteBtn" data-id="${user.id}">Delete</button>
        </td>
        </tr>`;
    });

    $("#usersTable").html(trElements);
  }
  $("#userForm").on("submit", function (e) {
    e.preventDefault();
    let id = $("#userId").val();
    let name = $("#name").val();
    let email = $("#email").val().trim();

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
      $("#emailError").text("Please enter a valid email");
      return;
    } else {
      $("#emailError").text("");
    }

    if (id) {
      $.ajax({
        url: `https://jsonplaceholder.typicode.com/users/${id}`,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({ id, name, email }),
        success: function () {
          emptyArray = emptyArray.map((user) =>
            user.id == id ? { ...user, name, email } : user,
          );
          renderUsers(emptyArray);
          resetForm();
        },
      });
    } else {
      $.ajax({
        url: "https://jsonplaceholder.typicode.com/users",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ name, email }),
        success: function (newUser) {
          emptyArray.push({
            ...newUser,
            id: emptyArray.length + 1,
          });
          renderUsers(emptyArray);
          resetForm();
        },
      });
    }
  });

  $(document).on("click", ".editBtn", function () {
    let id = $(this).data("id");
    let user = emptyArray.find((u) => u.id == id);
    $(`#row-${id}`).html(`
              <td>${user.id}</td>
      <td><input type="text" id="edit-name-${id}" value="${user.name}" /></td>
      <td><input type="email" id="edit-email-${id}" value="${user.email}" /></td>
      <td>
        <button class="saveBtn" data-id="${id}">Save</button>
      </td>
        `);
  });
  $(document).on("click", ".saveBtn", function () {
    let id = $(this).data("id");
    let newName = $(`#edit-name-${id}`).val();
    let newEmail = $(`#edit-email-${id}`).val();

    $.ajax({
      url: `https://jsonplaceholder.typicode.com/users/${id}`,
      method: "PUT",
      contentType: "application/json",
      data: JSON.stringify({ id, name: newName, email: newEmail }),
      success: function () {
        emptyArray = emptyArray.map((user) =>
          user.id == id ? { ...user, name: newName, email: newEmail } : user,
        );

        renderUsers(emptyArray);
        resetForm();
      },
    });
  });

  let userToDelete = null;

  $(document).on("click", ".deleteBtn", function () {
    userToDelete = $(this).data("id");

    $("#deleteDialog").dialog({
      modal: true,
      buttons: {
        Delete: function () {
          $.ajax({
            url: `https://jsonplaceholder.typicode.com/users/${userToDelete}`,
            method: "DELETE",
            success: function () {
              emptyArray = emptyArray.filter((user) => user.id != userToDelete);

              renderUsers(emptyArray);
              resetForm();
            },
          });

          $(this).dialog("close");
        },
        Cancel: function () {
          $(this).dialog("close");
        },
      },
    });
  });
  function resetForm() {
    $("#userForm")[0].reset();
    $("#userId").val("");
    $("#formTitle").text("Add User");
  }
});
