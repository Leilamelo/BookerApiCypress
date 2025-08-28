// Bibliotecas
import loginData from '../fixtures/login.json'
import bookingData from '../fixtures/booking.json'
import updateBooking from '../fixtures/updateBooking.json'

let authToken;
let bookingId;

before(() => {
  // Creat token
  cy.request('POST', '/auth', loginData).then(({ body }) => {
    authToken = body.token
  })

  // Creat booking
  cy.request('POST', '/booking', bookingData).then(({ body }) => {
    bookingId = body.bookingid
  })
})

describe('Testes de API - Restful-Booker', () => {
  // Simular Criar usuário - Essa API não permite criar usuários
  it('Creat Token', () => {
    cy.request({
      method: 'POST',
      url: '/auth',
      body: loginData
    }).then(({ status, body }) => {
      expect(status).to.eq(200)
      expect(body).to.have.property('token')
      authToken = body.token
      cy.log('Token gerado e armazenado:', authToken)
    })
  });

  // POST Criar a reserva
  it('Create Booking', () => {
    cy.request({
      method: 'POST',
      url: '/booking',
      body: bookingData,
    }).then((response) => {// Verificações do teste de criação de reserva
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('bookingid')
      bookingId = response.body.bookingid // salva o ID
      expect(response.body.booking.firstname).to.eq('Fabio');
      expect(response.body.booking.lastname).to.eq('Rossi');
      expect(response.body.booking.totalprice).to.eq(550);
      expect(response.body.booking.depositpaid).to.eq(true);
      expect(response.body.booking.bookingdates.checkin).to.eq('2025-08-26');
      expect(response.body.booking.bookingdates.checkout).to.eq('2025-08-30');
      expect(response.body.booking.additionalneeds).to.eq('Wi-Fi');
      cy.log(`ID da reserva criada: ${bookingId}`)
    })
  })

  // PUT - Atualizar a reserva
  it('Update Booking', () => {
    cy.request({
      method: 'PUT',
      url: `/booking/${bookingId}`,
      headers: {
        Cookie: `token=${authToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: updateBooking,
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.firstname).to.eq('Fabio');
      expect(response.body.lastname).to.eq('Rossi');
      expect(response.body.totalprice).to.eq(750);
      expect(response.body.depositpaid).to.be.true;
      expect(response.body.bookingdates.checkin).to.eq('2025-08-26');
      expect(response.body.bookingdates.checkout).to.eq('2025-09-01');
      expect(response.body.additionalneeds).to.eq('Wi-Fi and Breakfast');
      cy.log(`Reserva atualizada com sucesso.: ${bookingId}`)
    })
  })

  // DEL  - Deleta a reserva
  it('Delete Booking', () => {
    cy.request({
      method: 'DELETE',
      url: `/booking/${bookingId}`,
      headers: {
        Cookie: `token=${authToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    }).then(({ status }) => {
      expect(status).to.eq(201)
      cy.log(`Reserva excluída com sucesso.: ${bookingId}`)
    })
  })

  // GET - Verificar a exclusão
  it('Verificar que a reserva foi realmente excluída', () => {
    cy.request({
      method: 'GET',
      url: `/booking/${bookingId}`,
      failOnStatusCode: false // evita falha automática
    }).then((response) => {
      expect(response.status).to.eq(404) // a API retorna 404 quando não encontra a reserva
      cy.log(`Confirmação: Reserva ${bookingId} não existe mais`)
    })
  })
});




