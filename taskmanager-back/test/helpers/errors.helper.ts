export function expectErrorMessage(response: any) {
  expect(response.body).toEqual(
    expect.objectContaining({
      errorsMessages: expect.arrayContaining([
        expect.objectContaining({
          message: expect.any(String),
          ...(response.body.errorsMessages[0]?.field && { field: expect.any(String) })
        })
      ])
    })
  );
}
