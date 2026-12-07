import * as service from './country.service.js';

export async function list(req, res, next) {
  try {
    const result = await service.listCountries(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const country = await service.getCountry(req.params.code);
    res.json(country);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const country = await service.createCountry(req.body);
    res.status(201).json(country);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const country = await service.updateCountry(req.params.code, req.body);
    res.json(country);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await service.deleteCountry(req.params.code);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const userId = req.user?.id || null;
    const country = await service.updateProfile(req.params.code, req.body, userId);
    res.json(country);
  } catch (err) {
    next(err);
  }
}

export async function addOrganization(req, res, next) {
  try {
    const org = await service.addOrganization(req.params.code, req.body);
    res.status(201).json(org);
  } catch (err) {
    next(err);
  }
}

export async function removeOrganization(req, res, next) {
  try {
    const result = await service.removeOrganization(req.params.code, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function addEvent(req, res, next) {
  try {
    const ev = await service.addEvent(req.params.code, req.body);
    res.status(201).json(ev);
  } catch (err) {
    next(err);
  }
}

export async function removeEvent(req, res, next) {
  try {
    const result = await service.removeEvent(req.params.code, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function importCsv(req, res, next) {
  try {
    let csvText = '';
    if (typeof req.body === 'string') {
      csvText = req.body;
    } else if (req.body?.csv) {
      csvText = req.body.csv;
    } else if (req.csvText) {
      csvText = req.csvText;
    }
    const result = await service.importCsv(csvText);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
