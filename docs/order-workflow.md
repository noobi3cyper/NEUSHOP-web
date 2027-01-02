# Order review

New orders start as **Chờ xác nhận**. In the local demo admin page, review an
order and select **Xác nhận đơn** or **Từ chối đơn**. A reviewed order cannot
be reviewed again. Each transition is recorded in the order status history.

**Đơn của tôi** shows the progress of orders placed in the current browser.
The browser stores the order IDs. Account-based order history remains a
separate milestone.

## Local verification

1. Start PostgreSQL and run the app with `npm run dev`.
2. Place an order from the storefront.
3. Open **Quản trị**, choose **Đến quản lý đơn hàng**, then confirm or reject it.
4. Open **Đơn của tôi** and refresh the status.

The automated API tests use a database stub. Run `npm test` for the tests
and `npm run build` to type-check and compile the frontend.
