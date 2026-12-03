const Page = require('../page')

class DeveloperMetricUploadPage extends Page {
  get titleText () {
    return 'Upload the statutory biodiversity metric file for the development project'
  }

  get path () {
    return 'developer/upload-metric-file'
  }

  open () {
    return super.open(this.path)
  }
}
module.exports = DeveloperMetricUploadPage
