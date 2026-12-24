"""Tempo's shared picture set, drawn with tools/rfc-pages/diagram-set/kit.py.

    python examples/tempo/rfc-pages/diagrams.py

Writes the SVG files beside this file. Every label repeats a line of this RFC (Design, UI/UX or
the Overview), and every proof tag says the case is fictional. The "what we store" picture
fixes no record for the view: how availability is held is free to vary.
"""
import os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'tools', 'rfc-pages', 'diagram-set'))
from kit import *

FICTION = [('u', 'Fictional case: no code was read, and nothing is built')]
SITES = [dict(r=0, t='Location A', sub='Its own calendar'), dict(r=1, t='Location B', sub='Its own calendar'),
         dict(r=2, t='Location C', sub='Its own calendar')]

# 1. The system today
save(HERE, 'system-today', lanes('today', 'One location at a time, so the scheduler phones the rest', FICTION, [
    ('The scheduler', 300, [
        dict(r=0, t='Opens one location\u2019s calendar', sub='One site at a time'),
        dict(r=1, t='Phones the other sites', sub='And builds a spreadsheet', k='r', pin=1),
        dict(r=2, t='Phones to confirm, then books', sub='From a single location\u2019s calendar', k='r', pin=2)]),
    ('Tempo', 300, [
        dict(r=0, t='The calendar', sub='Built around one location'),
        dict(r=2, t='Booking', sub='Nothing checks the source at booking', k='r', pin=3)]),
    ('The operator\u2019s locations', 320, SITES)],
    [((0, 0), (1, 0), MUT, False), ((1, 0), (2, 0), MUT, False), ((0, 2), (1, 1), MUT, False), ((1, 1), (2, 2), MUT, False)],
    [(1, RED, 'Three calls to fill one shift across three sites', ''),
     (2, RED, 'A call to confirm before every booking', ''),
     (3, RED, 'A collision shows up later', 'A slot taken at the source can still be booked')],
    'Today. The scheduler opens one location\u2019s calendar, phones the other sites, phones again to confirm, then books from a single location\u2019s '
    'calendar. Nothing checks the source at the moment of booking, so a collision shows up later.'))

# 2. The system proposed: the same parts in the same places
save(HERE, 'system-proposed', lanes('proposed', 'One view reads every location, and booking checks the source', FICTION, [
    ('The scheduler', 300, [
        dict(r=0, t='Opens the availability view', sub='Every location, for the same time range', k='b'),
        dict(r=1, t='No calls to the other sites', sub='Free and booked cells, side by side', k='b'),
        dict(r=2, t='Books from the view', sub='By selecting a free cell', k='b')]),
    ('Tempo', 300, [
        dict(r=0, t='Availability view', sub='One operator\u2019s locations only', k='b', dash=True, pin='A', pc=BLU),
        dict(r=1, t='\u201cUnknown\u201d, never free', sub='For a location that doesn\u2019t answer', k='b', dash=True, pin='B', pc=BLU),
        dict(r=2, t='Conflict check', sub='Asks the location again at booking', k='b', dash=True, pin='C', pc=BLU)]),
    ('The operator\u2019s locations', 320, SITES)],
    [((0, 0), (1, 0), BLU, False), ((1, 0), (2, 0), BLU, False), ((1, 1), (2, 1), BLU, True), ((0, 2), (1, 2), BLU, False), ((1, 2), (2, 2), BLU, False)],
    [('A', BLU, 'One view across all of an operator\u2019s locations', 'Scope is enforced server-side'),
     ('B', BLU, 'A location with no data shows as \u201cunknown\u201d', 'Its cells can\u2019t be booked from the view'),
     ('C', BLU, 'A conflict check at the moment of booking', 'A slot just taken is refused, with alternatives')],
    'Proposed. The scheduler opens one availability view that reads every location for one operator. A location that doesn\u2019t answer shows as unknown, '
    'never as free. Booking from the view asks the location again, so a slot just taken is refused.',
    note='Dashed boxes are new and not built. How availability is aggregated, and how the conflict is detected, are free to vary.'))

# 3. The journey, today and proposed: one scheduler filling one shift across three sites
save(HERE, 'journey-today', journey('today', 'One shift, three sites, three calls', FICTION, 'The scheduler', [
    dict(name='Find who\u2019s free', do='Opens one location\u2019s calendar, then phones the other sites.', see='One location at a time',
         ref='UI/UX: Unified availability view', sys='The calendar is built around one location.', k=('r', 'r', 'n')),
    dict(name='Confirm', do='Phones to confirm before booking.', see='', sys='Nothing in the product checks another site.', k=('r', 'n', 'r')),
    dict(name='Book', do='Books from a single location\u2019s calendar.', see='Booked',
         ref='UI/UX: Booking a slot that changed at the source', sys='A slot taken at the source can still be booked. The collision shows up later.', k=('n', 'n', 'r')),
    ], 'Three calls to fill one shift, and still a double-booking.',
    'Today. To fill one shift across three sites the scheduler opens one location\u2019s calendar, phones the other sites, phones to confirm and books. '
    'Nothing checks the source, so a collision shows up later.'))

save(HERE, 'journey-proposed', journey('proposed', 'The same shift: one view, no calls', FICTION, 'The scheduler', [
    dict(name='Find who\u2019s free', do='Opens the availability view.', see='One grid: locations and staff down the side, time across the top',
         ref='UI/UX: Unified availability view', sys='One view reads every location for one operator.', k=('n', 'b', 'b'), dash=(0, 1, 1)),
    dict(name='Pick a slot', do='Selects a free cell.', see='A location with no data is hatched and labelled \u201cunknown\u201d',
         ref='UI/UX: A location whose data is unavailable', sys='A location that doesn\u2019t answer shows as unknown, never as free.', k=('n', 'b', 'b'), dash=(0, 1, 1)),
    dict(name='Book', do='Books from the view. No call.', see='Booked, or \u201ctaken\u201d with the nearest free slots',
         ref='UI/UX: Booking a slot that changed at the source', sys='The booking checks the source at that moment.', k=('n', 'b', 'b'), dash=(0, 1, 1)),
    ], 'No calls, and a stale slot is refused before it becomes a double-booking.',
    'Proposed. The scheduler opens the availability view, selects a free cell and books with no call. A location with no data shows as unknown. '
    'The booking checks the source, so a slot just taken is refused with the nearest free slots.',
    'Dashed boxes are mock-ups: no screen and no code exists yet.'))

# 4. What we store: the calendars stay the record
save(HERE, 'data', data('proposed', 'The calendars stay the record, and the view reads them', FICTION, [
    [dict(name='Availability view', tag='New', note='One per operator. Reads every location.', prose=True, fields=[
        ('How it holds availability is free to vary: push, pull or a materialised view.', True),
        ('A location that doesn\u2019t answer is unknown, never free.', True)])],
    [dict(name='Location calendar', tag='As today', note='One per location, and built around one location.', prose=True, fields=[
        ('Who is booked at that location, and when.', False)])],
    [dict(name='Booking', tag='Changed', note='Made from a single location\u2019s calendar today.', prose=True, fields=[
        ('Made from the view.', True),
        ('Checked against its location at the moment of booking.', True)])],
    ], [((0, 0), (1, 0), 'reads', True, BLU), ((1, 0), (2, 0), 'checks', True, BLU, True)],
    'What we store, proposed. Each location keeps its own calendar, as today. A new availability view reads every calendar for one operator; how it holds '
    'availability is free to vary. A booking is made from the view and checked against its location at the moment of booking.',
    'No record is fixed for the view: engineering chooses how it holds availability.'))

# 5. The states: a cell in the view
save(HERE, 'states', states('proposed', 'A cell is free, booked or unknown, and booking checks it once more', FICTION, [
    ('Free', 'Shown as free in the view. Can be selected.', 'n', True),
    ('Checked', 'The booking asks the location again.', 'b', True),
    [('Booked', 'The slot was still free.', 'g', True), ('Refused', 'Taken at the source. The dialog offers the nearest free slots.', 'r', True)],
    ], ['the scheduler books it', 'the location answers'], [
    ('Already booked', 'Taken at its location. Shown as booked.', 'n', True),
    ('Unknown', 'The location didn\u2019t answer. Hatched, with a retry. Can\u2019t be booked from the view.', 'q', True),
    ], 'Proposed states of a cell in the availability view. A free cell is checked against its location when the scheduler books it, and becomes booked or '
    'is refused. A cell can also be booked already, or unknown when its location doesn\u2019t answer.',
    'Other states', 'Every state is a mock-up on UI/UX: none is built. An unknown cell never shows as free.', gap=150))
print('ok')
