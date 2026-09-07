# Wang Bang

Wang Bang is a private web platform for one household. Wedding preparation is
one feature area; the product does not model multiple households or multiple
weddings.

## Language

**Household Platform**:
The single private space used by one family to manage shared information.
_Avoid_: Tenant, organization, workspace

**Household Ledger**:
The household's chronological record of income and expenses.
_Avoid_: Wedding Budget, Budget Ledger

**Ledger Entry**:
One dated income or expense recorded in the Household Ledger. Its amount is
always positive; its type determines whether it adds to or subtracts from the
balance.
_Avoid_: Payment, Budget Item, transaction

**Household Calendar**:
The household's general calendar for family appointments and everyday plans.
_Avoid_: Wedding Plan, project calendar

**Schedule Item**:
One single-day item in the Household Calendar, with an optional time range.
_Avoid_: Wedding Schedule Item, task

**Wedding**:
The area for organizing one wedding's preparation schedule and finances,
especially dated preparation, money already paid, and remaining balances.
_Avoid_: Wedding project, wedding workspace

**Wedding Settings**:
The one wedding's shared details, such as its date, venue, and target budget.
_Avoid_: Wedding account, wedding workspace

**Wedding Schedule Item**:
A calendar entry for wedding preparation on a specific date.
_Avoid_: Wedding task, wedding project

**Dashboard**:
A summary view of wedding preparation, including budget progress and D-day information derived from dates.
_Avoid_: Project overview

**Plan**:
A calendar used only to record dated wedding preparation schedule items.
_Avoid_: Checklist, task board, project plan

**Budget Ledger**:
A ledger of contracted wedding purchases, money already paid, and remaining
balances during wedding preparation.
_Avoid_: Project budget

**Budget Item**:
One contracted wedding purchase, including its category, optional vendor and
contract file, cumulative paid amount, and optional remaining-balance due date.
_Avoid_: Payment, expense transaction

**Paid Amount**:
The cumulative amount already paid for a Budget Item. On creation this normally
starts with the contract deposit; later payments are reflected by editing it.
_Avoid_: Separate payment record, installment

**Remaining Balance**:
The contracted amount minus the Paid Amount. It may have one expected due date
and can be marked fully paid from the Budget Ledger list.
_Avoid_: Payment Installment
