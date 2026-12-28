# Test external CSS imports in ROES Web

Use [Nichols RW Test](https://www.roeswebtest.com/configs/NicholsRWTest/products/standard) only. Save a copy of the current test CSS first. This guide does not publish a stylesheet or change ROES.

The goal is to see whether ROES can load styles from nicholsphotolab.com. If it can, a scheduled process could generate estimated ready dates outside ROES. CSS alone cannot calculate business days.

## 1. Check for a request without hosting a file

1. Open the test catalog in Chrome. Press **Command + Option + I**, open **Network**, select **Disable cache**, and filter by `roes-test.css`. Keep DevTools open.
2. In the ROES **test** configuration, put this line at the very top of the custom CSS, before any style rules.

   ```css
   @import url("https://nicholsphotolab.com/roes-test.css");
   ```

3. Save and apply the test configuration. Return to the catalog and press **Command + Shift + R**.
4. Select the request in Network. Check **Headers** for the status and Content-Type, then inspect **Response**.

| Result | What to check |
| --- | --- |
| 404 | The browser tried the import. Proceed to the hosted test. |
| 200 with HTML | The site may have returned a fallback page. Publish the CSS file at the exact URL. |
| 200 with `text/css` | Verify the response contains the expected rule and check the visible result. |
| Blocked by CSP | Check **Console** for the blocked domain and policy. Ask ROES support whether the domain can be allowed. |
| No request | Clear the filter, confirm the test configuration was saved, and check that the import is first. Search **Elements** for `roes-test.css` and check **Console** for errors. |

## 2. Confirm the stylesheet actually applies

Arrange to serve the following temporary file at the URL above with Content-Type `text/css`. If a file already exists there, use a new filename and update the import and filter to match.

```css
.products-gridthumb-group .products-gridthumb-label {
  color: magenta !important;
  background-color: yellow !important;
}
```

Hard refresh again. **Pass** when the external response contains this rule and group names such as **Photo Prints** turn magenta on yellow. The individual **Unique Size on Photo Paper** product should keep its usual styling.

If the CSS loads but nothing changes, inspect **Photo Prints** in **Elements → Styles**. Check whether the selector still matches and whether another rule overrides it. As a control, temporarily replace the import with the rule itself and reload. A successful control verifies the selector only.

## 3. Clean up and record the result

Restore the original test CSS, save, and reload. Confirm the colors return to normal and the request disappears. Remove any temporary stylesheet created solely for this test and restore the previous cache setting.

Record the date, HTTP status, Content-Type, visible result, and any Console errors. Before relying on generated dates, test updates with normal caching enabled and confirm the lab calendar, holidays, cutoff time, and time zone.
